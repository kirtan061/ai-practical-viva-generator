import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List

from ..database.connection import get_db
from ..database import models
from ..utils.security import get_current_user
from ..services.ai_service import generate_structured_json, generate_text

router = APIRouter(prefix="/api/viva", tags=["viva"])

class VivaGenerateRequest(BaseModel):
    upload_id: Optional[int] = None
    subject: Optional[str] = None
    count: int = 10 # standard, up to 50
    difficulty: str = "Medium" # 'Easy', 'Medium', 'Hard'

class VivaItem(BaseModel):
    question: str
    answer: str
    difficulty: str

class VivaEvaluateRequest(BaseModel):
    question: str
    expected_answer: str
    user_answer: str

class VivaEvaluateResponse(BaseModel):
    score: int # 0 to 10
    feedback: str
    model_answer: str

@router.post("/generate", response_model=List[VivaItem])
def generate_viva_questions(
    req: VivaGenerateRequest,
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
            raise HTTPException(status_code=404, detail="Upload not found")
        content = upload.text_content or ""
        context_source = f"upload '{upload.filename}'"
    elif req.subject:
        content = f"Subject: {req.subject}"
        context_source = f"subject '{req.subject}'"
    else:
        raise HTTPException(status_code=400, detail="Either upload_id or subject is required")

    if not content.strip():
        content = "General undergraduate computer science and engineering practical/lab syllabus."
        
    text_snippet = content[:8000]

    system_instruction = (
        "You are an external practical examiner conducting a university-level Viva Voce. "
        "You ask short, conceptual, and probing questions to test the student's hands-on understanding of labs, theory, and implementation."
    )
    
    prompt = (
        f"Generate exactly {req.count} Viva questions with their ideal, precise answers at '{req.difficulty}' difficulty "
        f"based on the following reference material:\n\n"
        f"--- REFERENCE MATERIAL ---\n{text_snippet}\n--- END REFERENCE MATERIAL ---\n\n"
        f"CRITICAL FORMAT RULES:\n"
        f"Return ONLY a JSON array of objects. Do not include markdown formatting outside the JSON.\n"
        f"Each object must contain EXACTLY these keys:\n"
        f'- "question": string (the Viva question)\n'
        f'- "answer": string (the ideal brief answer, 2-3 sentences)\n'
        f'- "difficulty": string, must be "{req.difficulty}"\n'
    )
    
    try:
        vivas_json = generate_structured_json(prompt, system_instruction=system_instruction, heavy=True)
        
        if not isinstance(vivas_json, list):
            if isinstance(vivas_json, dict) and "viva" in vivas_json:
                vivas_json = vivas_json["viva"]
            elif isinstance(vivas_json, dict) and "questions" in vivas_json:
                vivas_json = vivas_json["questions"]
            else:
                raise ValueError("Response is not a list of viva items.")
                
        valid_vivas = []
        for item in vivas_json:
            if isinstance(item, dict) and "question" in item and "answer" in item:
                valid_vivas.append(item)
                
        if not valid_vivas:
            raise ValueError("No valid Viva items parsed.")
            
        # Store in DB
        for v in valid_vivas:
            db_v = models.Viva(
                upload_id=req.upload_id,
                question=v["question"],
                answer=v["answer"],
                difficulty=req.difficulty
            )
            db.add(db_v)
            
        # Add to history
        history_msg = f"Generated {len(valid_vivas)} Viva questions on {context_source} (Difficulty: {req.difficulty})"
        db_history = models.History(
            user_id=current_user.id,
            action_type="viva",
            query=history_msg,
            response=f"Successfully generated {len(valid_vivas)} Viva questions."
        )
        db.add(db_history)
        db.commit()
        
        return [
            VivaItem(
                question=v["question"],
                answer=v["answer"],
                difficulty=req.difficulty
            ) for v in valid_vivas
        ]
        
    except Exception as e:
        print(f"Error generating Viva questions: {e}")
        # Return dummy fallback questions
        return [
            VivaItem(
                question="Explain the difference between a process and a thread.",
                answer="A process is an independent program execution unit with its own address space, whereas a thread is a lightweight execution path within a process sharing the process's memory space.",
                difficulty="Medium"
            ),
            VivaItem(
                question="What is the purpose of virtual memory?",
                answer="Virtual memory provides an illusion of a large contiguous memory space by mapping virtual addresses to physical RAM or secondary storage (swap space).",
                difficulty="Medium"
            )
        ]

@router.post("/evaluate", response_model=VivaEvaluateResponse)
def evaluate_answer(
    req: VivaEvaluateRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    system_instruction = (
        "You are an expert academic examiner. Evaluate the student's spoken/written answer "
        "against the question and expected model answer. Grade it constructively out of 10."
    )
    
    prompt = (
        f"Question: {req.question}\n"
        f"Model Expected Answer: {req.expected_answer}\n"
        f"Student's Answer: {req.user_answer}\n\n"
        f"Evaluate the student's answer. Give a score from 0 (completely wrong) to 10 (perfectly correct/complete). "
        f"Provide short, actionable, and constructive feedback pointing out gaps or correctness.\n\n"
        f"CRITICAL: Return ONLY a JSON object with keys:\n"
        f'- "score": integer between 0 and 10\n'
        f'- "feedback": string (constructive critique)\n'
        f'- "model_answer": string (refined perfect answer to show the student)'
    )
    
    try:
        evaluation = generate_structured_json(prompt, system_instruction=system_instruction)
        
        # Add entry to user performance analytics if score is low, to identify weak topics
        if evaluation.get("score", 10) < 6:
            # We will query and update analytics weak topics
            analytics = db.query(models.Analytics).filter(models.Analytics.user_id == current_user.id).first()
            if analytics:
                weak = json.loads(analytics.weak_topics or "[]")
                # Parse keywords from question as a weak topic
                keywords = [w for w in req.question.split() if len(w) > 4 and w.lower() not in ("what", "explain", "describe", "difference", "between")]
                topic_name = " ".join(keywords[:2])
                if topic_name and topic_name not in weak:
                    weak.append(topic_name)
                    analytics.weak_topics = json.dumps(weak[:8]) # limit to 8 weak topics
                    db.commit()
                    
        return VivaEvaluateResponse(
            score=evaluation.get("score", 5),
            feedback=evaluation.get("feedback", "Good attempt, try to cover key terms."),
            model_answer=evaluation.get("model_answer", req.expected_answer)
        )
    except Exception as e:
        print(f"Error evaluating viva answer: {e}")
        return VivaEvaluateResponse(
            score=5,
            feedback="Could not evaluate answer via AI. Please compare your answer manually with the model answer.",
            model_answer=req.expected_answer
        )
