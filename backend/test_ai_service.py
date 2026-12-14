import os
import sys
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__))))
from app.services.ai_service import generate_text, active_dataset_var

print("Testing generate_text:")
res = generate_text("Tell me a joke")
print("Response:", res)
