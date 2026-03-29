import os
import google.generativeai as genai
from dotenv import load_dotenv
from pathlib import Path

# Load env
base_dir = Path(__file__).resolve().parent
load_dotenv(base_dir / ".env")
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    print("GEMINI_API_KEY not found in .env")
    exit(1)

genai.configure(api_key=api_key)

print(f"Using API Key: {api_key[:10]}...")

try:
    for m in genai.list_models():
        print(f"{m.name} - {m.supported_generation_methods}")
except Exception as e:
    print(f"Error: {e}")
