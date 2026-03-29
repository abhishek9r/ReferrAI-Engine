import google.generativeai as genai
from integrations.ai.base import BaseAIProvider
import json

class GeminiProvider(BaseAIProvider):

    def __init__(self, api_key: str):
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel("gemma-3-4b-it") # use 2.0-flash instead of 1.5-flash

    def generate_text(self, prompt: str, **kwargs) -> str:
        response = self.model.generate_content(prompt)
        return response.text

    def generate_json(self, prompt: str, schema: dict = None, **kwargs) -> dict:
        response_text = self.generate_text(prompt, **kwargs)
        cleaned_response = response_text.strip()
        if cleaned_response.startswith('```json'):
            cleaned_response = cleaned_response[7:]
            if cleaned_response.endswith('```'):
                cleaned_response = cleaned_response[:-3]
        return json.loads(cleaned_response.strip())
