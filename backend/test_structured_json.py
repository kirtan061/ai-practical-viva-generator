import os
import sys
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__))))
from app.services.ai_service import generate_structured_json

print("Testing generate_structured_json for mcqs:")
res = generate_structured_json("Generate 5 MCQs for Operating Systems")
print("Response:", res)
