from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional, Any

from ..database.connection import get_db
from ..database import models
from ..utils.security import get_current_user

router = APIRouter(prefix="/api/history", tags=["history"])

class HistoryItem(BaseModel):
    id: int
    action_type: str
    query: str
    response: str
    is_bookmarked: bool
    created_at: Any # datetime

    class Config:
        from_attributes = True

@router.get("/list")
def list_history(
    search: Optional[str] = None,
    bookmark_only: bool = False,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    query = db.query(models.History).filter(models.History.user_id == current_user.id)
    
    if bookmark_only:
        query = query.filter(models.History.is_bookmarked == True)
        
    if search:
        query = query.filter(
            models.History.query.ilike(f"%{search}%") | 
            models.History.response.ilike(f"%{search}%")
        )
        
    history = query.order_by(models.History.created_at.desc()).all()
    
    return [{
        "id": h.id,
        "action_type": h.action_type,
        "query": h.query,
        "response": h.response,
        "is_bookmarked": h.is_bookmarked,
        "created_at": h.created_at
    } for h in history]

@router.post("/{history_id}/bookmark")
def toggle_bookmark(
    history_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    history = db.query(models.History).filter(
        models.History.id == history_id,
        models.History.user_id == current_user.id
    ).first()
    
    if not history:
        raise HTTPException(status_code=404, detail="History entry not found")
        
    history.is_bookmarked = not history.is_bookmarked
    db.commit()
    
    return {
        "id": history.id,
        "is_bookmarked": history.is_bookmarked,
        "message": "Bookmark updated"
    }

@router.delete("/{history_id}")
def delete_history(
    history_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    history = db.query(models.History).filter(
        models.History.id == history_id,
        models.History.user_id == current_user.id
    ).first()
    
    if not history:
        raise HTTPException(status_code=404, detail="History entry not found")
        
    db.delete(history)
    db.commit()
    
    return {"message": "History entry deleted successfully"}
