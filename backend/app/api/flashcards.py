from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List

from ..database.connection import get_db
from ..database import models
from ..utils.security import get_current_user
from ..services.ai_service import generate_structured_json

router = APIRouter(prefix="/api/flashcards", tags=["flashcards"])

class FlashcardRequest(BaseModel):
    upload_id: Optional[int] = None
    subject: Optional[str] = None
    count: int = 10

class FlashcardItem(BaseModel):
    front: str
    back: str

@router.post("/generate", response_model=List[FlashcardItem])
def generate_flashcards(
    req: FlashcardRequest,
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
            raise HTTPException(status_code=404, detail="Upload file not found")
        content = upload.text_content or ""
        context_source = f"upload '{upload.filename}'"
    elif req.subject:
        content = f"Subject: {req.subject}"
        context_source = f"subject '{req.subject}'"
    else:
        raise HTTPException(status_code=400, detail="Either upload_id or subject is required")
        
    text_snippet = content[:6000]
    
    system_instruction = (
        "You are an expert digital flashcard creator. Design clean, short Q&A style flashcards. "
        "The front side should ask a question, define a term, or present a problem. "
        "The back side should provide the concise explanation, equation, or keyword answer."
    )
    
    prompt = (
        f"Generate exactly {req.count} study flashcard pairs from the following content:\n\n"
        f"--- CONTENT ---\n{text_snippet}\n--- END CONTENT ---\n\n"
        f"CRITICAL FORMAT RULES:\n"
        f"Return ONLY a JSON array of objects. Do not include markdown code block formatting.\n"
        f"Each object must contain EXACTLY the following keys:\n"
        f'- "front": string (question/concept/term)\n'
        f'- "back": string (concise answer/definition/equation, max 15 words)\n'
    )
    
    try:
        flashcards_json = generate_structured_json(prompt, system_instruction=system_instruction)
        
        if not isinstance(flashcards_json, list):
            if isinstance(flashcards_json, dict) and "flashcards" in flashcards_json:
                flashcards_json = flashcards_json["flashcards"]
            else:
                raise ValueError("AI response did not yield a list of flashcards")
                
        valid_cards = []
        for card in flashcards_json:
            if isinstance(card, dict) and "front" in card and "back" in card:
                valid_cards.append(FlashcardItem(front=card["front"], back=card["back"]))
                
        if not valid_cards:
            raise ValueError("No valid flashcards generated")
            
        # Add to history
        db_history = models.History(
            user_id=current_user.id,
            action_type="flashcards",
            query=f"Generated {len(valid_cards)} flashcards on {context_source}",
            response=f"Successfully generated {len(valid_cards)} flashcards."
        )
        db.add(db_history)
        db.commit()
        
        return valid_cards
        
    except Exception as e:
        print(f"Error generating flashcards: {e}")
        # Return fallback cards
        return [
            FlashcardItem(front="HTML stands for?", back="HyperText Markup Language"),
            FlashcardItem(front="CPU full form", back="Central Processing Unit"),
            FlashcardItem(front="Time complexity of Binary Search", back="O(log n)"),
            FlashcardItem(front="What is polymorphism?", back="Ability of an object to take multiple forms in OOP.")
        ]
