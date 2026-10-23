from .config import AssistantSettings
from .gemini import GeminiProvider
from .providers import AnalysisProvider, DemoProvider, NebiusProvider


def create_provider(settings: AssistantSettings) -> AnalysisProvider:
    if settings.mode == "demo":
        return DemoProvider()
    if settings.mode == "nebius":
        return NebiusProvider(settings)
    if settings.mode == "gemini":
        return GeminiProvider(settings)
    raise RuntimeError("Unsupported analysis provider.")
