import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from typing import List, Optional

from ..database.connection import get_db
from ..database import models
from ..utils.security import get_current_user
from ..utils.file_parser import extract_text
from ..services.ocr_service import perform_ocr
from ..services.vector_store import chunk_text, save_vector_store, delete_vector_store

router = APIRouter(prefix="/api/upload", tags=["upload"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Allowed file extensions
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".pptx", ".txt", ".png", ".jpg", ".jpeg", ".webp", ".bmp"}
MAX_FILE_SIZE_MB = 10

@router.post("/file")
async def upload_file(
    file: UploadFile = File(...),
    subject_id: Optional[int] = Form(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    filename = file.filename
    ext = os.path.splitext(filename)[1].lower()
    
    # 1. Validation
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format '{ext}'. Allowed formats: {', '.join(ALLOWED_EXTENSIONS)}"
        )
        
    # Check subject if provided
    if subject_id:
        subj = db.query(models.Subject).filter(models.Subject.id == subject_id).first()
        if not subj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Subject not found"
            )
            
    # Save file temporarily to compute size and process
    temp_filepath = os.path.join(UPLOAD_DIR, f"temp_{current_user.id}_{filename}")
    
    try:
        with open(temp_filepath, "wb") as f:
            shutil.copyfileobj(file.file, f)
            
        file_size_mb = os.path.getsize(temp_filepath) / (1024 * 1024)
        if file_size_mb > MAX_FILE_SIZE_MB:
            os.remove(temp_filepath)
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"File exceeds maximum size of {MAX_FILE_SIZE_MB}MB."
            )
            
        # 2. Extract Text (OCR or parser)
        is_image = ext in (".png", ".jpg", ".jpeg", ".webp", ".bmp")
        if is_image:
            extracted_text = perform_ocr(temp_filepath)
            file_type = "image"
        else:
            extracted_text = extract_text(temp_filepath)
            file_type = ext[1:] # e.g. 'pdf', 'docx'
            
        if not extracted_text or "Error" in extracted_text[:20]:
            print(f"Warning: Text extraction empty or had errors: {extracted_text[:100]}")
            
        # Create unique database record first to get upload.id for unique filename
        upload_record = models.Upload(
            filename=filename,
            filepath="", # populated below
            file_type=file_type,
            text_content=extracted_text,
            subject_id=subject_id,
            user_id=current_user.id
        )
        db.add(upload_record)
        db.commit()
        db.refresh(upload_record)
        
        # Save file with permanent filepath
        permanent_filename = f"user_{current_user.id}_upload_{upload_record.id}{ext}"
        permanent_filepath = os.path.join(UPLOAD_DIR, permanent_filename)
        shutil.move(temp_filepath, permanent_filepath)
        
        # Update record
        upload_record.filepath = permanent_filepath
        db.commit()
        
        # 3. Build FAISS index for document chat
        if extracted_text and len(extracted_text.strip()) > 10:
            chunks = chunk_text(extracted_text)
            save_vector_store(upload_record.id, chunks)
            
        return {
            "id": upload_record.id,
            "filename": upload_record.filename,
            "file_type": upload_record.file_type,
            "subject_id": upload_record.subject_id,
            "text_content": extracted_text,
            "message": "File uploaded and indexed successfully."
        }
        
    except Exception as e:
        if os.path.exists(temp_filepath):
            os.remove(temp_filepath)
        print(f"Error handling upload: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process upload: {str(e)}"
        )

@router.get("/list")
def list_uploads(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    uploads = db.query(models.Upload).filter(models.Upload.user_id == current_user.id).order_by(models.Upload.created_at.desc()).all()
    return [{
        "id": u.id,
        "filename": u.filename,
        "file_type": u.file_type,
        "subject_name": u.subject.name if u.subject else None,
        "created_at": u.created_at
    } for u in uploads]

@router.delete("/{upload_id}")
def delete_upload(
    upload_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    upload = db.query(models.Upload).filter(
        models.Upload.id == upload_id,
        models.Upload.user_id == current_user.id
    ).first()
    
    if not upload:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Upload not found"
        )
        
    # Delete physics file
    if os.path.exists(upload.filepath):
        try:
            os.remove(upload.filepath)
        except Exception as e:
            print(f"Error removing physical file: {e}")
            
    # Delete FAISS indices
    delete_vector_store(upload.id)
    
    # Delete DB records
    db.delete(upload)
    db.commit()
    
    return {"message": "File deleted successfully"}
