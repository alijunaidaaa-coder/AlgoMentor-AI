"""Google Gemini Developer API adapter; no SDK, tools, or code execution."""

import json

import httpx

from .config import AssistantSettings
from .prompts import build_messages
from .providers import InvalidProviderResponse, ProviderTimeout, ProviderUnavailable
from .schemas import AnalysisContent, AnalyzeRequest


def output_schema() -> dict:
    """Use Google's basic JSON Schema subset; enforce all size limits locally."""
    def simplify(value):
        if isinstance(value, list):
            return [simplify(item) for item in value]
        if isinstance(value, dict):
            result = {}
            for key, item in value.items():
                if key == "properties":
                    result[key] = {name: simplify(schema) for name, schema in item.items()}
                elif key in {"type", "required", "items", "anyOf", "additionalProperties"}:
                    result[key] = simplify(item)
            return result
        return value
    return simplify(AnalysisContent.model_json_schema())


class GeminiProvider:
    def __init__(self, settings: AssistantSettings, transport: httpx.AsyncBaseTransport | None = None):
        self.settings = settings
        self.transport = transport

    async def analyze(self, request: AnalyzeRequest) -> AnalysisContent:
        if not self.settings.gemini_ready():
            raise ProviderUnavailable()
        key = self.settings.gemini_api_key.get_secret_value()
        model = self.settings.gemini_model.removeprefix("models/")
        # Fixed official host; model validation prevents path/query injection.
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        messages = build_messages(request)
        payload = {
            "systemInstruction": {"parts": [{"text": messages[0]["content"]}]},
            "contents": [{"role": "user", "parts": [{"text": messages[1]["content"]}]}],
            "generationConfig": {
                "candidateCount": 1,
                "maxOutputTokens": self.settings.max_tokens,
                "responseMimeType": "application/json",
                "responseJsonSchema": output_schema(),
            },
        }
        try:
            async with httpx.AsyncClient(
                timeout=httpx.Timeout(self.settings.timeout_seconds, connect=5),
                follow_redirects=False, trust_env=False, transport=self.transport,
            ) as client:
                async with client.stream(
                    "POST", url, headers={"x-goog-api-key": key, "Content-Type": "application/json"}, json=payload,
                ) as response:
                    if response.status_code != 200:
                        raise ProviderUnavailable()
                    body = bytearray()
                    async for chunk in response.aiter_bytes():
                        body.extend(chunk)
                        if len(body) > 256_000:
                            raise InvalidProviderResponse()
            envelope = json.loads(body)
            if envelope.get("promptFeedback", {}).get("blockReason"):
                raise InvalidProviderResponse()
            candidates = envelope["candidates"]
            if not isinstance(candidates, list) or len(candidates) != 1:
                raise InvalidProviderResponse()
            candidate = candidates[0]
            if candidate.get("finishReason") != "STOP" or any(rating.get("blocked") for rating in candidate.get("safetyRatings", [])):
                raise InvalidProviderResponse()
            content = candidate["content"]
            if content.get("role") != "model":
                raise InvalidProviderResponse()
            parts = content["parts"]
            if not isinstance(parts, list) or not parts:
                raise InvalidProviderResponse()
            texts = []
            for part in parts:
                # Thought text is never returned as the answer; no executable/tool parts.
                if not isinstance(part.get("text"), str) or set(part) - {"text", "thought", "thoughtSignature"}:
                    raise InvalidProviderResponse()
                if part.get("thought") is True:
                    continue
                if "thought" in part and part["thought"] is not False:
                    raise InvalidProviderResponse()
                texts.append(part["text"])
            result = AnalysisContent.model_validate_json("".join(texts))
            secrets = [key, self.settings.api_key.get_secret_value()]
            output = [result.explanation, *result.suspected_issues, *result.suggested_improvements, result.complexity_notes or ""]
            if any(secret in text for secret in secrets if secret for text in output):
                raise InvalidProviderResponse()
            return result
        except httpx.TimeoutException:
            raise ProviderTimeout() from None
        except httpx.HTTPError:
            raise ProviderUnavailable() from None
        except (ValueError, TypeError, KeyError, IndexError, AttributeError):
            raise InvalidProviderResponse() from None
