import asyncio
import json

import httpx
import pytest
from fastapi.testclient import TestClient
from pydantic import SecretStr

from app.assistant.config import AssistantSettings
from app.assistant.factory import create_provider
from app.assistant.gemini import GeminiProvider, output_schema
from app.assistant.prompts import build_messages
from app.assistant.providers import DemoProvider, NebiusProvider
from app.assistant.schemas import AnalysisContent, AnalyzeRequest
from app.main import create_app

# Clearly fake fixture strings, never sent over a network.
CREDENTIAL = "gemini-unit-test-placeholder-not-a-key"
OTHER_CREDENTIAL = "nebius-unit-test-placeholder-not-a-key"
PAYLOAD = {"code": "int main() { return 0; }", "question": "What does this do?", "action": "explain"}
CONTENT = {"explanation": "Returns zero.", "suspected_issues": [], "suggested_improvements": [], "complexity_notes": "O(1) time and space."}


def settings(**changes):
    values = dict(mode="gemini", gemini_api_key=SecretStr(CREDENTIAL), gemini_model="mock-model-only", api_key=SecretStr(OTHER_CREDENTIAL))
    values.update(changes)
    return AssistantSettings(**values)


def envelope(content=CONTENT, finish="STOP", parts=None):
    return {"candidates": [{"finishReason": finish, "content": {"role": "model", "parts": parts if parts is not None else [{"text": json.dumps(content)}]}}]}


def app_with_transport(handler, config=None):
    config = config or settings()
    app = create_app(config)
    app.state.analysis_provider = GeminiProvider(config, httpx.MockTransport(handler))
    return app


@pytest.mark.parametrize("action", ["explain", "debug", "improve"])
def test_success_and_official_request_shape(action, caplog):
    def handler(request):
        assert request.method == "POST"
        assert str(request.url) == "https://generativelanguage.googleapis.com/v1beta/models/mock-model-only:generateContent"
        assert not request.url.query
        assert request.headers["x-goog-api-key"] == CREDENTIAL
        assert "authorization" not in request.headers
        payload = json.loads(request.content)
        expected_messages = build_messages(AnalyzeRequest(**{**PAYLOAD, "action": action}))
        assert payload["systemInstruction"] == {"parts": [{"text": expected_messages[0]["content"]}]}
        assert payload["contents"] == [{"role": "user", "parts": [{"text": expected_messages[1]["content"]}]}]
        assert payload["generationConfig"] == {"candidateCount": 1, "maxOutputTokens": 1024, "responseMimeType": "application/json", "responseJsonSchema": output_schema()}
        assert "tools" not in payload and "toolConfig" not in payload
        assert CREDENTIAL not in json.dumps(payload)
        assert OTHER_CREDENTIAL not in json.dumps(payload)
        return httpx.Response(200, json=envelope())
    with TestClient(app_with_transport(handler)) as client:
        response = client.post("/api/code/analyze", json={**PAYLOAD, "action": action})
    assert response.status_code == 200
    data = response.json()
    assert data["mode"] == "gemini" and data["is_demo"] is False
    assert data["action"] == action
    assert data["explanation"] == CONTENT["explanation"]
    assert set(data) == set(CONTENT) | {"mode", "action", "is_demo", "notice"}
    assert response.headers["cache-control"] == "no-store"
    assert CREDENTIAL not in response.text + caplog.text
    assert OTHER_CREDENTIAL not in response.text + caplog.text


def test_remote_schema_uses_existing_content_fields():
    schema = output_schema()
    assert set(schema["properties"]) == set(AnalysisContent.model_fields)
    assert set(schema["required"]) == set(AnalysisContent.model_fields)
    assert schema["additionalProperties"] is False


@pytest.mark.parametrize("status", [301, 400, 401, 403, 404, 429, 500, 503])
def test_http_failures_are_safe_without_retries_or_fallback(status, caplog):
    calls = []
    def handler(request):
        calls.append(request)
        return httpx.Response(status, text=CREDENTIAL, headers={"Location": "https://example.com/steal"})
    with TestClient(app_with_transport(handler)) as client:
        response = client.post("/api/code/analyze", json=PAYLOAD)
    assert response.status_code == 503
    assert len(calls) == 1
    assert CREDENTIAL not in response.text + caplog.text


@pytest.mark.parametrize("error,status", [(httpx.ReadTimeout, 504), (httpx.ConnectTimeout, 504), (httpx.ConnectError, 503)])
def test_network_failures_and_timeouts(error, status, caplog):
    def handler(request):
        raise error(CREDENTIAL, request=request)
    with TestClient(app_with_transport(handler)) as client:
        response = client.post("/api/code/analyze", json=PAYLOAD)
    assert response.status_code == status
    assert CREDENTIAL not in response.text + caplog.text


@pytest.mark.parametrize("data", [
    {}, {"candidates": []}, {"candidates": [None]}, {"candidates": "wrong"},
    {"promptFeedback": {"blockReason": "SAFETY"}, **envelope()},
    envelope(finish="MAX_TOKENS"), envelope(finish="SAFETY"), envelope(finish="RECITATION"),
    envelope(content={}), envelope(content={**CONTENT, "extra": "not allowed"}),
    envelope(content={**CONTENT, "explanation": ""}), envelope(content={**CONTENT, "explanation": "x" * 6001}),
    envelope(content={**CONTENT, "suspected_issues": ["x"] * 11}),
    envelope(content={**CONTENT, "complexity_notes": 123}),
    envelope(content={**CONTENT, "explanation": CREDENTIAL}),
    envelope(content={**CONTENT, "explanation": OTHER_CREDENTIAL}),
    envelope(parts=[]), envelope(parts=[{"text": "```json\n{}\n```"}]),
    envelope(parts=[{"functionCall": {"name": "execute"}}]),
    envelope(parts=[{"text": json.dumps(CONTENT), "executableCode": {"code": "anything"}}]),
    envelope(parts=[{"text": json.dumps(CONTENT), "thought": "not-a-boolean"}]),
], ids=lambda value: None)
def test_invalid_output_rejected(data, caplog):
    with TestClient(app_with_transport(lambda request: httpx.Response(200, json=data))) as client:
        response = client.post("/api/code/analyze", json=PAYLOAD)
    assert response.status_code == 502
    assert CREDENTIAL not in response.text + caplog.text
    assert OTHER_CREDENTIAL not in response.text + caplog.text


@pytest.mark.parametrize("body", [b"invalid json", b"x" * 256_001], ids=["bad-json", "oversized"])
def test_invalid_or_oversized_envelope(body):
    with TestClient(app_with_transport(lambda request: httpx.Response(200, content=body))) as client:
        assert client.post("/api/code/analyze", json=PAYLOAD).status_code == 502


def test_parts_joining_excludes_thoughts_and_allows_null_complexity():
    text = json.dumps({**CONTENT, "complexity_notes": None})
    parts = [{"text": "private reasoning", "thought": True}, {"text": text[:20]}, {"text": text[20:]}]
    with TestClient(app_with_transport(lambda request: httpx.Response(200, json=envelope(parts=parts)))) as client:
        response = client.post("/api/code/analyze", json=PAYLOAD)
    assert response.status_code == 200
    assert response.json()["complexity_notes"] is None
    assert "private reasoning" not in response.text


def test_candidate_safety_block_is_rejected():
    data = envelope()
    data["candidates"][0]["safetyRatings"] = [{"blocked": True}]
    with TestClient(app_with_transport(lambda request: httpx.Response(200, json=data))) as client:
        assert client.post("/api/code/analyze", json=PAYLOAD).status_code == 502


@pytest.mark.parametrize("changes", [{"gemini_api_key": SecretStr("")}, {"gemini_model": ""}, {"gemini_api_key": SecretStr("bad\nheader")}, {"gemini_model": "../other"}, {"gemini_model": "model?key=secret"}, {"gemini_model": "https://example.com/model"}, {"gemini_model": "models/a/b"}])
def test_invalid_config_never_makes_request(changes):
    def forbidden(request):
        raise AssertionError("Invalid configuration must not reach HTTP transport")
    with TestClient(app_with_transport(forbidden, settings(**changes))) as client:
        assert client.post("/api/code/analyze", json=PAYLOAD).status_code == 503
        assert client.get("/api/health").json() == {"status": "ok"}


def test_model_prefix_normalization():
    def handler(request):
        assert request.url.path == "/v1beta/models/mock-model-only:generateContent"
        return httpx.Response(200, json=envelope())
    with TestClient(app_with_transport(handler, settings(gemini_model="models/mock-model-only"))) as client:
        assert client.post("/api/code/analyze", json=PAYLOAD).status_code == 200


@pytest.mark.parametrize("mode,provider", [("demo", DemoProvider), ("nebius", NebiusProvider), ("gemini", GeminiProvider)])
def test_provider_selection(mode, provider):
    app = create_app(AssistantSettings(mode=mode))
    assert isinstance(app.state.analysis_provider, provider)
    assert isinstance(create_provider(AssistantSettings(mode=mode)), provider)


def test_env_precedence_legacy_compatibility_and_safe_defaults(monkeypatch):
    monkeypatch.delenv("AI_PROVIDER", raising=False)
    monkeypatch.delenv("AI_MODE", raising=False)
    monkeypatch.delenv("GEMINI_MODEL", raising=False)
    monkeypatch.setenv("GEMINI_API_KEY", CREDENTIAL)
    assert AssistantSettings.from_env().mode == "demo"
    assert AssistantSettings.from_env().gemini_model == ""
    monkeypatch.setenv("AI_MODE", "nebius")
    assert AssistantSettings.from_env().mode == "nebius"
    monkeypatch.setenv("AI_PROVIDER", "gemini")
    monkeypatch.setenv("GEMINI_MODEL", "models/mock-model-only")
    config = AssistantSettings.from_env()
    assert config.mode == "gemini"
    assert config.gemini_ready()
    assert CREDENTIAL not in repr(config)
    assert "gemini_api_key" not in config.model_dump()
    monkeypatch.setenv("AI_PROVIDER", "demo")
    assert AssistantSettings.from_env().mode == "demo"
    for value in ["", "auto", "unknown"]:
        monkeypatch.setenv("AI_PROVIDER", value)
        with pytest.raises(RuntimeError) as exc:
            AssistantSettings.from_env()
        assert CREDENTIAL not in str(exc.value)


def test_rate_limits_apply_to_gemini():
    app = app_with_transport(lambda request: httpx.Response(200, json=envelope()), settings(requests_per_minute=1))
    with TestClient(app) as client:
        assert client.post("/api/code/analyze", json=PAYLOAD).status_code == 200
        assert client.post("/api/code/analyze", json=PAYLOAD).status_code == 429
        assert client.get("/api/health").status_code == 200


def test_overall_deadline_still_bounds_adapter():
    async def handler(request):
        await asyncio.sleep(2)
        return httpx.Response(200, json=envelope())
    with TestClient(app_with_transport(handler, settings(timeout_seconds=1))) as client:
        assert client.post("/api/code/analyze", json=PAYLOAD).status_code == 504
