from openai import OpenAI
from integrations.ai.base import BaseAIProvider
import json

class OpenAIProvider(BaseAIProvider):

    def __init__(self, api_key: str):
        self.client = OpenAI(api_key=api_key)

    def generate_text(self, prompt: str, **kwargs) -> str:
        response = self.client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            **kwargs
        )
        return response.choices[0].message.content

    def generate_json(self, prompt: str, schema: dict = None, **kwargs) -> dict:
        response = self.generate_text(prompt, **kwargs)
        # Assuming the response is a valid JSON string, possibly wrapped in markdown
        cleaned_response = response.strip()
        if cleaned_response.startswith('```json'):
            cleaned_response = cleaned_response[7:]
            if cleaned_response.endswith('```'):
                cleaned_response = cleaned_response[:-3]
        return json.loads(cleaned_response.strip())
