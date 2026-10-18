"""Local development API. Run from backend/ with uvicorn app.main:app."""

import os

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .assistant.config import AssistantSettings
from .assistant.guards import AnalyzeGuard, PrototypeRateLimiter
from .assistant.providers import DemoProvider, NebiusProvider
from .assistant.routes import router


def create_app(settings: AssistantSettings | None = None) -> FastAPI:
    app = FastAPI(title="AlgoMentor AI", version="0.1.0")
    settings = settings or AssistantSettings.from_env()
    app.state.assistant_settings = settings
    app.state.analysis_provider = DemoProvider() if settings.mode == "demo" else NebiusProvider(settings)
    app.include_router(router)
    app.add_middleware(AnalyzeGuard, limiter=PrototypeRateLimiter(settings.requests_per_minute, settings.global_requests_per_minute))

    @app.exception_handler(RequestValidationError)
    async def validation_error(_request: Request, _exc: RequestValidationError):
        # FastAPI's default errors include submitted input; do not echo arbitrary data.
        return JSONResponse(status_code=422, content={"detail": "Invalid request. Supply code (1–20000 characters, not blank), action (explain/debug/improve), and optional question (up to 2000 characters). Extra fields are not allowed."})
    origins = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ]
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=False,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )

    @app.get("/api/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    return app


app = create_app()
