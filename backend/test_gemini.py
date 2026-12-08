from google import genai

from app.config import settings

if not settings.GEMINI_API_KEY:
    raise SystemExit("GEMINI_API_KEY is missing. Check backend/.env")

client = genai.Client(api_key=settings.GEMINI_API_KEY)

response = client.models.generate_content(
    model=settings.GEMINI_MODEL,
    contents=(
        "In two sentences, explain what a Python IndexError is "
        "and give one example that causes it."
    ),
)

print("Model:", settings.GEMINI_MODEL)
print("Response:\n", response.text)