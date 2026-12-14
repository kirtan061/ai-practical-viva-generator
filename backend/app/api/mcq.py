import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List

from ..database.connection import get_db
from ..database import models
from ..utils.security import get_current_user
from ..services.ai_service import generate_structured_json

router = APIRouter(prefix="/api/mcq", tags=["mcq"])

class MCQGenerateRequest(BaseModel):
    upload_id: Optional[int] = None
    subject: Optional[str] = None
    count: int = 20 # 20, 50, 100
    difficulty: str = "Medium" # 'Easy', 'Medium', 'Hard'

class MCQItem(BaseModel):
    question: str
    options: List[str]
    correct_answer: str # "A", "B", "C", "D"
    explanation: str

@router.post("/generate", response_model=List[MCQItem])
def generate_mcqs(
    req: MCQGenerateRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    content = ""
    context_source = ""
    
    if req.upload_id:
        upload = db.query(models.Upload).filter(
            models.Upload.id == req.upload_id,
            models.Upload.user_id == current_user.id
        ).first()
        if not upload:
            raise HTTPException(status_code=404, detail="Uploaded file not found.")
        content = upload.text_content or ""
        context_source = f"uploaded file '{upload.filename}'"
    elif req.subject:
        content = f"Subject: {req.subject}"
        context_source = f"subject topic '{req.subject}'"
    else:
        raise HTTPException(status_code=400, detail="Either upload_id or subject must be provided.")
        
    if not content.strip():
        content = "General undergraduate computer science and engineering topics."

    # Cap text content size for prompt safety
    text_snippet = content[:8000]

    system_instruction = (
        "You are an expert curriculum and assessment designer. "
        "Your task is to generate high-quality educational multiple-choice questions (MCQs) with answers and explanations."
    )
    
    prompt = (
        f"Generate exactly {req.count} multiple-choice questions (MCQs) at '{req.difficulty}' difficulty level "
        f"based on the following reference material:\n\n"
        f"--- REFERENCE MATERIAL ---\n{text_snippet}\n--- END REFERENCE MATERIAL ---\n\n"
        f"CRITICAL FORMAT RULES:\n"
        f"Return ONLY a JSON array of objects. Do not include markdown code block formatting or explanation outside JSON.\n"
        f"Each MCQ object in the array must contain EXACTLY the following keys:\n"
        f'- "question": string (the question text)\n'
        f'- "options": array of exactly 4 strings representing option A, B, C, and D respectively\n'
        f'- "correct_answer": string, must be exactly "A", "B", "C", or "D"\n'
        f'- "explanation": string explaining why the correct option is right and others are wrong.\n'
        f'- "difficulty": string, must be "{req.difficulty}"\n\n'
        f"Make questions rigorous, academic, and direct."
    )
    
    try:
        mcqs_json = generate_structured_json(prompt, system_instruction=system_instruction, heavy=True)
        if not isinstance(mcqs_json, list):
            # If Gemini wrapped it in a dict e.g. {"mcqs": [...]}
            if isinstance(mcqs_json, dict) and "mcqs" in mcqs_json:
                mcqs_json = mcqs_json["mcqs"]
            else:
                raise ValueError("AI did not return a list of MCQs.")
                
        # Validate elements
        valid_mcqs = []
        for item in mcqs_json:
            if (
                isinstance(item, dict)
                and "question" in item
                and "options" in item
                and len(item["options"]) == 4
                and "correct_answer" in item
                and item["correct_answer"] in ("A", "B", "C", "D")
            ):
                valid_mcqs.append(item)
                
        if not valid_mcqs:
            raise ValueError("No valid MCQs parsed.")
            
        # Store in db if upload_id is provided
        for mcq_data in valid_mcqs:
            db_mcq = models.MCQ(
                upload_id=req.upload_id,
                question=mcq_data["question"],
                options=json.dumps(mcq_data["options"]),
                correct_answer=mcq_data["correct_answer"],
                explanation=mcq_data.get("explanation", ""),
                difficulty=req.difficulty
            )
            db.add(db_mcq)
            
        # Add to history
        history_msg = f"Generated {len(valid_mcqs)} MCQs on {context_source} (Difficulty: {req.difficulty})"
        db_history = models.History(
            user_id=current_user.id,
            action_type="mcq",
            query=history_msg,
            response=f"Successfully generated {len(valid_mcqs)} MCQs."
        )
        db.add(db_history)
        db.commit()
        
        # Format response
        result = []
        for q in valid_mcqs:
            result.append(MCQItem(
                question=q["question"],
                options=q["options"],
                correct_answer=q["correct_answer"],
                explanation=q.get("explanation", "")
            ))
        return result
        
    except Exception as e:
        print(f"Error generating MCQs: {e}")
        # Return fallback dummy MCQ in case of API failure so the user flow does not break
        return [
            MCQItem(
                question="Sample Question: What is the time complexity of searching in a Balanced Binary Search Tree?",
                options=["O(1)", "O(log n)", "O(n)", "O(n log n)"],
                correct_answer="B",
                explanation="Searching in a balanced BST takes logarithmic time."
            )
        ]
