import os
import re
from typing import Literal
from urllib.parse import urlsplit

from pydantic import BaseModel, ConfigDict, Field, SecretStr


# Both hosts are documented by Nebius. Never forward credentials to arbitrary URLs.
ALLOWED_HOSTS = {"api.tokenfactory.nebius.com", "api.tokenfactory.us-central1.nebius.com"}


class AssistantSettings(BaseModel):
    model_config = ConfigDict(frozen=True, hide_input_in_errors=True)
    mode: Literal["demo", "nebius", "gemini"] = "demo"
    api_key: SecretStr = Field(default_factory=lambda: SecretStr(""), repr=False, exclude=True)
    model: str = ""
    base_url: str = ""
    gemini_api_key: SecretStr = Field(default_factory=lambda: SecretStr(""), repr=False, exclude=True)
    gemini_model: str = ""
    max_tokens: int = Field(default=1_024, ge=128, le=2_048)
    timeout_seconds: float = Field(default=25, ge=1, le=60, allow_inf_nan=False)
    requests_per_minute: int = Field(default=10, ge=1, le=60)
    global_requests_per_minute: int = Field(default=60, ge=1, le=120)

    @classmethod
    def from_env(cls) -> "AssistantSettings":
        try:
            settings = cls(
                # Explicit new selector wins; preserve existing AI_MODE deployments.
                mode=os.getenv("AI_PROVIDER", os.getenv("AI_MODE", "demo")).strip().lower(),
                api_key=SecretStr(os.getenv("NEBIUS_API_KEY", "")),
                model=os.getenv("NEBIUS_MODEL", "").strip(),
                base_url=os.getenv("NEBIUS_BASE_URL", "").strip().rstrip("/"),
                gemini_api_key=SecretStr(os.getenv("GEMINI_API_KEY", "")),
                gemini_model=os.getenv("GEMINI_MODEL", "").strip(),
                max_tokens=os.getenv("AI_MAX_OUTPUT_TOKENS", "1024"),
                timeout_seconds=os.getenv("AI_TIMEOUT_SECONDS", "25"),
                requests_per_minute=os.getenv("AI_REQUESTS_PER_MINUTE", "10"),
                global_requests_per_minute=os.getenv("AI_GLOBAL_REQUESTS_PER_MINUTE", "60"),
            )
            if settings.mode not in {"demo", "nebius", "gemini"}:
                raise ValueError("Unsupported mode")
            return settings
        except ValueError:
            raise RuntimeError("Invalid assistant configuration; check backend environment settings.") from None

    def nebius_ready(self) -> bool:
        """Fail closed on missing configuration; keep health/demo usable without a key."""
        try:
            url = urlsplit(self.base_url)
            key = self.api_key.get_secret_value()
            return bool(
                key and key.isascii() and not any(char.isspace() for char in key)
                and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_./:-]{0,199}", self.model)
                and url.scheme == "https" and url.hostname in ALLOWED_HOSTS
                and url.netloc == url.hostname and url.path.rstrip("/") == "/v1"
                and not url.query and not url.fragment
            )
        except ValueError:
            return False

    def gemini_ready(self) -> bool:
        key = self.gemini_api_key.get_secret_value()
        return bool(
            key and all(32 < ord(char) < 127 for char in key)
            and re.fullmatch(r"(?:models/)?[A-Za-z0-9][A-Za-z0-9._-]{0,199}", self.gemini_model)
        )
