import os
import google.generativeai as genai
from dotenv import load_dotenv

env_path = os.path.join(os.path.dirname(__file__), ".env")
load_dotenv(env_path)
api_key = os.getenv("GEMINI_API_KEY")

genai.configure(api_key=api_key)

for m in ["models/gemini-embedding-2", "models/gemini-embedding-001"]:
    print(f"Testing embedding model {m}...")
    try:
        response = genai.embed_content(
            model=m,
            content="Hello world",
            task_type="retrieval_document"
        )
        print(f"Success: Embedding generated successfully for {m}!")
    except Exception as e:
        print(f"Error generating embedding for {m}: {e}")
