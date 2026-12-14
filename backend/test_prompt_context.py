import os
import sys
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__))))
from app.services.ai_service import get_prompt_with_dataset_context, active_dataset_var

active_dataset_var.set("WikiText-103")
try:
    print("Testing prompt generation with dataset context:")
    res = get_prompt_with_dataset_context("Explain deadlock")
    print("Response Context length:", len(res))
    print("Content preview:\n", res[:500])
except Exception as e:
    print(f"Error occurred during prompt generation: {e}")
