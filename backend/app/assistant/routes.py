import asyncio

from fastapi import APIRouter, Depends, HTTPException, Request

from .providers import AnalysisProvider, InvalidProviderResponse, ProviderTimeout, ProviderUnavailable
from .schemas import AnalyzeRequest, AnalyzeResponse

router = APIRouter()


def get_provider(request: Request) -> AnalysisProvider:
    return request.app.state.analysis_provider


@router.post("/api/code/analyze", response_model=AnalyzeResponse)
async def analyze_code(body: AnalyzeRequest, request: Request, provider: AnalysisProvider = Depends(get_provider)):
    try:
        # Overall deadline also bounds slow streaming responses, not just socket idle time.
        async with asyncio.timeout(request.app.state.assistant_settings.timeout_seconds):
            content = await provider.analyze(body)
        mode = request.app.state.assistant_settings.mode
        return AnalyzeResponse(
            **content.model_dump(), action=body.action, mode=mode, is_demo=mode == "demo",
            notice="DEMO / MOCK: canned sample; no AI model or real code analysis." if mode == "demo" else "AI-generated static review; may be incorrect. Code was not compiled or executed.",
        )
    except (TimeoutError, ProviderTimeout):
        raise HTTPException(504, "Analysis provider timed out. Try again later.") from None
    except ProviderUnavailable:
        raise HTTPException(503, "Analysis provider unavailable or not configured. Check backend settings or try later.") from None
    except InvalidProviderResponse:
        raise HTTPException(502, "Analysis provider returned an invalid or incomplete response.") from None
    except Exception:
        # No raw exceptions, source code, upstream bodies, or settings enter logs/responses.
        raise HTTPException(502, "Analysis could not be completed safely.") from None
