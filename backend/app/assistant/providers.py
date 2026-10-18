import json
from typing import Protocol

import httpx
from pydantic import ValidationError

from .config import AssistantSettings
from .prompts import build_messages
from .schemas import AnalysisContent, AnalyzeRequest


class ProviderUnavailable(Exception):
    pass


class ProviderTimeout(Exception):
    pass


class InvalidProviderResponse(Exception):
    pass


class AnalysisProvider(Protocol):
    async def analyze(self, request: AnalyzeRequest) -> AnalysisContent: ...


class DemoProvider:
    async def analyze(self, request: AnalyzeRequest) -> AnalysisContent:
        # Deliberately canned: never imply the source has actually been analyzed.
        return AnalysisContent(
            explanation=f"DEMO / MOCK ONLY: this is a canned {request.action} example. No AI model was called and your code was not analyzed, compiled, or executed.",
            suspected_issues=["DEMO checklist only: inspect array bounds and variable initialization; no issue has been detected in your submission."],
            suggested_improvements=["DEMO checklist only: use descriptive names and test edge cases; this is not a code-specific suggestion."],
            complexity_notes="DEMO ONLY: complexity was not assessed. Real analysis must state assumptions about input size and operations.",
        )


class NebiusProvider:
    def __init__(self, settings: AssistantSettings, transport: httpx.AsyncBaseTransport | None = None):
        self.settings = settings
        self.transport = transport

    async def analyze(self, request: AnalyzeRequest) -> AnalysisContent:
        if not self.settings.nebius_ready():
            raise ProviderUnavailable()  # Never include config or credentials in exceptions.
        key = self.settings.api_key.get_secret_value()
        payload = {
            "model": self.settings.model,
            "messages": build_messages(request),
            "max_tokens": self.settings.max_tokens,
            "temperature": 0,
            "stream": False,
        }
        try:
            async with httpx.AsyncClient(
                timeout=httpx.Timeout(self.settings.timeout_seconds, connect=5),
                follow_redirects=False, trust_env=False, transport=self.transport,
            ) as client:
                async with client.stream(
                    "POST", self.settings.base_url.rstrip("/") + "/chat/completions",
                    headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
                    json=payload,
                ) as response:
                    if response.status_code != 200:
                        raise ProviderUnavailable()
                    body = bytearray()
                    async for chunk in response.aiter_bytes():
                        body.extend(chunk)
                        if len(body) > 256_000:
                            raise InvalidProviderResponse()
            envelope = json.loads(body)
            choice = envelope["choices"][0]
            if choice.get("finish_reason") != "stop" or choice["message"].get("refusal"):
                raise InvalidProviderResponse()
            content = choice["message"]["content"]
            if not isinstance(content, str):
                raise InvalidProviderResponse()
            result = AnalysisContent.model_validate_json(content)
            # Defense in depth if an upstream ever reflects the Authorization value.
            texts = [result.explanation, *result.suspected_issues, *result.suggested_improvements, result.complexity_notes or ""]
            if any(key in text for text in texts):
                raise InvalidProviderResponse()
            return result
        except httpx.TimeoutException:
            raise ProviderTimeout() from None
        except httpx.HTTPError:
            raise ProviderUnavailable() from None
        except (ValueError, TypeError, KeyError, IndexError, AttributeError, ValidationError):
            raise InvalidProviderResponse() from None
