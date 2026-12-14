from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from ..database.connection import get_db
from ..database import models
from ..utils.security import get_current_user
from ..services.ai_service import generate_text

router = APIRouter(prefix="/api/practical", tags=["practical"])

class PracticalGenerateRequest(BaseModel):
    subject: str
    unit: str
    topic: str
    language: str = "Python"
    difficulty: str = "Medium"

class PracticalResponse(BaseModel):
    aim: str
    theory: str
    algorithm: str
    flowchart: str # Mermaid script format
    code: str
    explanation: str
    output: str
    conclusion: str
    advantages: str
    disadvantages: str
    applications: str

@router.post("/generate", response_model=PracticalResponse)
def generate_practical(
    req: PracticalGenerateRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    system_instruction = (
        "You are an expert laboratory instructor and computer science curriculum developer. "
        "Create standard, detailed, and clear lab manual records for experiments."
    )
    
    prompt = (
        f"Generate a comprehensive lab practical report for the following topic:\n"
        f"Subject: {req.subject}\n"
        f"Unit: {req.unit}\n"
        f"Topic/Experiment: {req.topic}\n"
        f"Programming Language: {req.language}\n"
        f"Difficulty: {req.difficulty}\n\n"
        f"Generate a document structured exactly into the following sections. "
        f"Use double-hashes (##) or plain lines, but separate each section with a divider `===SECTION_NAME===`. "
        f"Here are the required sections:\n"
        f"1. AIM: Clear statement of what the experiment achieves.\n"
        f"2. THEORY: Detailed academic explanation of the concepts behind the topic.\n"
        f"3. ALGORITHM: Step-by-step description of the logic or implementation.\n"
        f"4. FLOWCHART: A clean, valid Mermaid.js flowchart (starting with graph TD) representing the algorithm.\n"
        f"5. CODE: Clean, compilable code implementing the topic, with clear comments.\n"
        f"6. EXPLANATION: Line-by-line or component-by-component walk-through of the code.\n"
        f"7. OUTPUT: Example console input and output format.\n"
        f"8. CONCLUSION: Brief summary of observations and successful execution.\n"
        f"9. ADVANTAGES: List of pros of this algorithm/concept.\n"
        f"10. DISADVANTAGES: List of cons or limitations.\n"
        f"11. APPLICATIONS: Real-world engineering or practical applications.\n\n"
        f"Ensure that each section is detailed. Start the section content immediately after the divider `===SECTION_NAME===`."
    )
    
    response = generate_text(prompt, system_instruction=system_instruction, heavy=True)
    
    # Save to history
    history_msg = f"Generated {req.language} Practical: {req.topic} ({req.subject})"
    db_history = models.History(
        user_id=current_user.id,
        action_type="practical",
        query=history_msg,
        response=response
    )
    db.add(db_history)
    db.commit()
    
    # Parse the sections
    sections = [
        "AIM", "THEORY", "ALGORITHM", "FLOWCHART", "CODE",
        "EXPLANATION", "OUTPUT", "CONCLUSION", "ADVANTAGES",
        "DISADVANTAGES", "APPLICATIONS"
    ]
    
    parsed = {}
    for i, sec in enumerate(sections):
        pattern = f"==={sec}==="
        if pattern in response:
            try:
                # Find start
                start = response.find(pattern) + len(pattern)
                # Find end (start of next section, or end of string)
                end = len(response)
                for next_sec in sections[i+1:]:
                    next_pattern = f"==={next_sec}==="
                    if next_pattern in response:
                        end = response.find(next_pattern)
                        break
                parsed[sec.lower()] = response[start:end].strip()
            except Exception:
                parsed[sec.lower()] = ""
        else:
            # Try parsing by markdown headings
            import re
            m = re.search(rf"##\s+{sec}.*?\n(.*?)(\n##|$)", response, re.DOTALL | re.IGNORECASE)
            parsed[sec.lower()] = m.group(1).strip() if m else f"Check generated history for {sec} section."

    # Return structure with fallbacks
    return PracticalResponse(
        aim=parsed.get("aim", "Aim not found in parsing."),
        theory=parsed.get("theory", "Theory details in history."),
        algorithm=parsed.get("algorithm", ""),
        flowchart=parsed.get("flowchart", "graph TD\n    Start --> End"),
        code=parsed.get("code", ""),
        explanation=parsed.get("explanation", ""),
        output=parsed.get("output", ""),
        conclusion=parsed.get("conclusion", ""),
        advantages=parsed.get("advantages", ""),
        disadvantages=parsed.get("disadvantages", ""),
        applications=parsed.get("applications", "")
    )

class AssignmentRequest(BaseModel):
    subject: str
    topic: str
    type: str

@router.post("/assignment")
def generate_assignment(
    req: AssignmentRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    system_instruction = (
        "You are an expert academic research writer. Write comprehensive, well-structured "
        "university-level coursework assignment answers, technical reports, synopses, and experiments."
    )
    
    prompt = (
        f"Generate a comprehensive, high-quality university {req.type} document on the following topic:\n"
        f"Subject Area: {req.subject}\n"
        f"Topic Title: {req.topic}\n\n"
        f"Structure the document professionally with clean markdown headings:\n"
        f"- INTRODUCTION: Introduce the core concepts and relevance.\n"
        f"- TECHNICAL METHODOLOGY / THEORY: Deep academic explanation of details, equations, or models.\n"
        f"- IMPLEMENTATION DETAILS / CASE STUDY: Practical layout, simulation, or example breakdown.\n"
        f"- RESULTS AND PERFORMANCE ANALYSIS: Analyze trade-offs, advantages, and limitations.\n"
        f"- CONCLUSION AND REFERENCES: Final takeaway points and standard APA-style bibliography.\n\n"
        f"Write at least 800 words of rich content. Do not use placeholders; explain all terms thoroughly."
    )
    
    content = generate_text(prompt, system_instruction=system_instruction, heavy=True)
    
    # Save DB record
    db_assignment = models.Assignment(
        topic=req.topic,
        type=req.type,
        generated_content=content
    )
    db.add(db_assignment)
    db.commit()
    
    return {"content": content}

