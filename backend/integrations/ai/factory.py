from django.conf import settings
from integrations.ai.providers.openai_provider import OpenAIProvider
from integrations.ai.providers.gemini_provider import GeminiProvider

def get_ai_provider():
    provider = getattr(settings, "AI_PROVIDER", "gemini").lower()

    if provider == "openai":
        return OpenAIProvider(getattr(settings, "OPENAI_API_KEY", ""))

    elif provider == "gemini":
        return GeminiProvider(getattr(settings, "GEMINI_API_KEY", ""))

    raise Exception(f"Invalid AI Provider: {provider}")
