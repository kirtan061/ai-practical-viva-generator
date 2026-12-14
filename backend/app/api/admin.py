import os
import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional

from ..database.connection import get_db
from ..database import models
from ..utils.security import get_admin_user
from ..services.vector_store import delete_vector_store

router = APIRouter(prefix="/api/admin", tags=["admin"])

PROMPTS_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "prompts", "templates.json")
os.makedirs(os.path.dirname(PROMPTS_FILE), exist_ok=True)

class SubjectCreate(BaseModel):
    name: str
    code: str

class PromptTemplateUpdate(BaseModel):
    template_name: str
    content: str

DEFAULT_PROMPTS = {
    "practical_generator": "Generate a comprehensive lab practical report...",
    "viva_generator": "Generate exactly Viva questions with their ideal answers...",
    "mcq_generator": "Generate multiple choice questions...",
    "code_explainer": "Explain this code line by line..."
}

def load_prompts() -> dict:
    if not os.path.exists(PROMPTS_FILE):
        with open(PROMPTS_FILE, "w", encoding="utf-8") as f:
            json.dump(DEFAULT_PROMPTS, f, ensure_ascii=False, indent=2)
        return DEFAULT_PROMPTS
    try:
        with open(PROMPTS_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return DEFAULT_PROMPTS

@router.get("/stats")
def admin_stats(
    db: Session = Depends(get_db),
    admin: models.User = Depends(get_admin_user)
):
    user_count = db.query(models.User).count()
    upload_count = db.query(models.Upload).count()
    history_count = db.query(models.History).count()
    subject_count = db.query(models.Subject).count()
    
    # Calculate total study hours across all users
    study_hours_sum = 0.0
    analytics_records = db.query(models.Analytics).all()
    for record in analytics_records:
        study_hours_sum += record.study_hours or 0.0
        
    return {
        "users": user_count,
        "uploads": upload_count,
        "history_logs": history_count,
        "subjects": subject_count,
        "total_study_hours": study_hours_sum
    }

@router.get("/users")
def list_users(
    db: Session = Depends(get_db),
    admin: models.User = Depends(get_admin_user)
):
    users = db.query(models.User).all()
    return [{
        "id": u.id,
        "name": u.name,
        "email": u.email,
        "role": u.role,
        "created_at": u.created_at
    } for u in users]

@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin: models.User = Depends(get_admin_user)
):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="You cannot delete yourself.")
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    
    # Delete their uploads from file system
    uploads = db.query(models.Upload).filter(models.Upload.user_id == user_id).all()
    for u in uploads:
        if os.path.exists(u.filepath):
            try:
                os.remove(u.filepath)
            except Exception:
                pass
        delete_vector_store(u.id)
        
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully."}

@router.get("/uploads")
def list_all_uploads(
    db: Session = Depends(get_db),
    admin: models.User = Depends(get_admin_user)
):
    uploads = db.query(models.Upload).all()
    return [{
        "id": u.id,
        "filename": u.filename,
        "file_type": u.file_type,
        "user_name": u.owner.name,
        "user_email": u.owner.email,
        "created_at": u.created_at
    } for u in uploads]

@router.delete("/uploads/{upload_id}")
def delete_upload_admin(
    upload_id: int,
    db: Session = Depends(get_db),
    admin: models.User = Depends(get_admin_user)
):
    upload = db.query(models.Upload).filter(models.Upload.id == upload_id).first()
    if not upload:
        raise HTTPException(status_code=404, detail="Upload not found.")
        
    if os.path.exists(upload.filepath):
        try:
            os.remove(upload.filepath)
        except Exception:
            pass
    delete_vector_store(upload.id)
    db.delete(upload)
    db.commit()
    return {"message": "File deleted successfully by admin."}

@router.post("/subjects")
def create_subject(
    req: SubjectCreate,
    db: Session = Depends(get_db),
    admin: models.User = Depends(get_admin_user)
):
    existing = db.query(models.Subject).filter(models.Subject.code == req.code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Subject code already registered.")
    
    subj = models.Subject(name=req.name, code=req.code)
    db.add(subj)
    db.commit()
    db.refresh(subj)
    return subj

@router.get("/subjects")
def list_subjects(
    db: Session = Depends(get_db)
):
    # Free endpoint (unsecured) since students need it to upload files
    return db.query(models.Subject).all()

@router.get("/prompts")
def get_prompt_templates(
    admin: models.User = Depends(get_admin_user)
):
    return load_prompts()

@router.post("/prompts")
def update_prompt_template(
    req: PromptTemplateUpdate,
    admin: models.User = Depends(get_admin_user)
):
    prompts = load_prompts()
    prompts[req.template_name] = req.content
    with open(PROMPTS_FILE, "w", encoding="utf-8") as f:
        json.dump(prompts, f, ensure_ascii=False, indent=2)
    return {"message": f"Prompt template '{req.template_name}' updated successfully."}
