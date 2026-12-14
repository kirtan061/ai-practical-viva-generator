from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from ..database.connection import get_db
from ..database import models
from ..utils.security import get_current_user
from ..services.ai_service import generate_text

router = APIRouter(prefix="/api/summary", tags=["summary"])

class SummaryRequest(BaseModel):
    upload_id: int

class RevisionRequest(BaseModel):
    upload_id: int
    revision_type: str # '1page', '5min', 'night_before'

class SummaryResponse(BaseModel):
    title: str
    content: str

@router.post("/summarize", response_model=SummaryResponse)
def summarize_notes(
    req: SummaryRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    upload = db.query(models.Upload).filter(
        models.Upload.id == req.upload_id,
        models.Upload.user_id == current_user.id
    ).first()
    
    if not upload:
        raise HTTPException(status_code=404, detail="Upload not found")
        
    text = upload.text_content or ""
    if not text.strip():
        raise HTTPException(status_code=400, detail="Document text content is empty.")
        
    prompt = (
        f"Summarize the following study material. Create a professional, detailed executive summary. "
        f"Highlight the core thesis, main headers, important formulas, and key definitions. "
        f"Use clean markdown with headers and lists.\n\n"
        f"Content:\n{text[:8000]}"
    )
    
    summary = generate_text(prompt, system_instruction="You are an expert academic summarizer.")
    
    # Save to notes table
    note_record = models.Note(
        upload_id=upload.id,
        title=f"Summary: {upload.filename}",
        content=summary,
        type="summary"
    )
    db.add(note_record)
    
    # Save to history
    db_history = models.History(
        user_id=current_user.id,
        action_type="summary",
        query=f"Summarized file '{upload.filename}'",
        response=summary
    )
    db.add(db_history)
    db.commit()
    
    return SummaryResponse(title=upload.filename, content=summary)

@router.post("/short-notes", response_model=SummaryResponse)
def short_notes(
    req: SummaryRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    upload = db.query(models.Upload).filter(
        models.Upload.id == req.upload_id,
        models.Upload.user_id == current_user.id
    ).first()
    
    if not upload:
        raise HTTPException(status_code=404, detail="Upload not found")
        
    text = upload.text_content or ""
    prompt = (
        f"Extract high-yield 'Short Notes' from this material. Focus on quick definitions, laws, "
        f"formulae, core algorithms, and diagram structures. Keep it extremely compact but comprehensive.\n\n"
        f"Content:\n{text[:8000]}"
    )
    
    notes = generate_text(prompt, system_instruction="You are an expert academic tutor.")
    
    # Save to history
    db_history = models.History(
        user_id=current_user.id,
        action_type="short_notes",
        query=f"Generated short notes for '{upload.filename}'",
        response=notes
    )
    db.add(db_history)
    db.commit()
    
    return SummaryResponse(title=f"Short Notes: {upload.filename}", content=notes)

@router.post("/important-topics", response_model=SummaryResponse)
def important_topics(
    req: SummaryRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    upload = db.query(models.Upload).filter(
        models.Upload.id == req.upload_id,
        models.Upload.user_id == current_user.id
    ).first()
    
    if not upload:
        raise HTTPException(status_code=404, detail="Upload not found")
        
    text = upload.text_content or ""
    prompt = (
        f"Analyze the following material and list the most important, high-yield 'Important Topics' likely to "
        f"be asked in university practical or theory exams. For each topic, provide a brief 2-sentence explanation of what to study.\n\n"
        f"Content:\n{text[:8000]}"
    )
    
    topics = generate_text(prompt, system_instruction="You are an expert academic curriculum analyzer.")
    
    # Save to history
    db_history = models.History(
        user_id=current_user.id,
        action_type="topics",
        query=f"Analyzed important topics in '{upload.filename}'",
        response=topics
    )
    db.add(db_history)
    db.commit()
    
    return SummaryResponse(title=f"Important Topics: {upload.filename}", content=topics)

@router.post("/revision", response_model=SummaryResponse)
def revision_notes(
    req: RevisionRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    upload = db.query(models.Upload).filter(
        models.Upload.id == req.upload_id,
        models.Upload.user_id == current_user.id
    ).first()
    
    if not upload:
        raise HTTPException(status_code=404, detail="Upload not found")
        
    text = upload.text_content or ""
    
    type_prompts = {
        "1page": "Generate a concise '1-Page Summary' of this material. Fit all critical concepts, theories, and bullet lists in a highly condensed markdown format.",
        "5min": "Generate a '5-Minute Revision Sheet'. Provide quick bullet points, acronyms, quick equations, and mnemonic tips for a student waiting outside the exam room.",
        "night_before": "Generate 'Night Before Exam' notes. Cover high-priority exam questions, complex theoretical breakdowns, algorithm steps, and critical topics to review before sleeping."
    }
    
    req_type = req.revision_type if req.revision_type in type_prompts else "1page"
    prompt = f"{type_prompts[req_type]}\n\nContent:\n{text[:8000]}"
    
    revision = generate_text(prompt, system_instruction="You are an expert exam revision coach.")
    
    # Save to notes table
    note_record = models.Note(
        upload_id=upload.id,
        title=f"Revision ({req_type}): {upload.filename}",
        content=revision,
        type=req_type
    )
    db.add(note_record)
    
    # Save to history
    db_history = models.History(
        user_id=current_user.id,
        action_type="revision",
        query=f"Generated {req_type} revision notes for '{upload.filename}'",
        response=revision
    )
    db.add(db_history)
    db.commit()
    
    return SummaryResponse(title=f"Revision Notes: {upload.filename}", content=revision)
