from abc import ABC, abstractmethod

class BaseAIProvider(ABC):

    @abstractmethod
    def generate_text(self, prompt: str, **kwargs) -> str:
        """Generate text from a given prompt."""
        pass

    @abstractmethod
    def generate_json(self, prompt: str, schema: dict = None, **kwargs) -> dict:
        """Generate JSON from a given prompt, constrained by an optional schema."""
        pass
