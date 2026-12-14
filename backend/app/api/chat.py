from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List

from ..database.connection import get_db
from ..database import models
from ..utils.security import get_current_user
from ..services.vector_store import query_vector_store
from ..services.ai_service import generate_text

router = APIRouter(prefix="/api/chat", tags=["chat"])

class ChatRequest(BaseModel):
    message: str
    upload_id: Optional[int] = None # RAG chat if upload_id is provided

class ChatResponse(BaseModel):
    response: str
    sources: List[str]

@router.post("", response_model=ChatResponse)
def chat(
    req: ChatRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    sources = []
    
    if req.upload_id:
        # Check upload permission
        upload = db.query(models.Upload).filter(
            models.Upload.id == req.upload_id,
            models.Upload.user_id == current_user.id
        ).first()
        
        if not upload:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Uploaded notes not found or access denied."
            )
            
        # 1. Retrieve matching chunks from vector store
        context_chunks = query_vector_store(upload.id, req.message, k=5)
        sources = context_chunks
        
        if context_chunks:
            context_str = "\n---\n".join(context_chunks)
            system_instruction = (
                "You are an expert AI Education Assistant. Answer the user's question using ONLY the provided document context. "
                "If the answer cannot be found or inferred from the context, state that clearly and do not make up facts. "
                "Provide a clear, detailed, and structured explanation using markdown. Include page facts or section names if mentioned."
            )
            prompt = (
                f"Document Context:\n{context_str}\n\n"
                f"User Question: {req.message}\n\n"
                f"Response:"
            )
        else:
            # Fallback to document text directly if FAISS index is empty
            if upload.text_content:
                system_instruction = "You are an expert AI Education Assistant. Answer using the uploaded document text."
                prompt = f"Document Text:\n{upload.text_content[:4000]}...\n\nQuestion: {req.message}"
            else:
                system_instruction = "You are an expert AI Education Assistant."
                prompt = req.message
    else:
        # General chat
        system_instruction = "You are an expert AI Education Assistant helping college students. Provide thorough, structured, and pedagogical explanations."
        prompt = req.message
        
    # Generate response
    response_text = generate_text(prompt, system_instruction=system_instruction)
    
    # Save to history
    history_record = models.History(
        user_id=current_user.id,
        action_type="chat" if not req.upload_id else "pdf_chat",
        query=req.message,
        response=response_text
    )
    db.add(history_record)
    db.commit()
    
    return {
        "response": response_text,
        "sources": sources
    }
