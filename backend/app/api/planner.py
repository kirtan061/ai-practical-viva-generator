import json
import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List

from ..database.connection import get_db
from ..database import models
from ..utils.security import get_current_user
from ..services.ai_service import generate_structured_json

router = APIRouter(prefix="/api/planner", tags=["planner"])

class StudyPlanRequest(BaseModel):
    exam_date: str # YYYY-MM-DD
    subjects: List[str]
    daily_hours: float

class StudyPlanResponse(BaseModel):
    id: int
    exam_date: str
    subjects: List[str]
    daily_hours: float
    plan_content: dict

@router.post("/generate", response_model=StudyPlanResponse)
def generate_study_plan(
    req: StudyPlanRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Parse dates to calculate remaining days
    try:
        exam_dt = datetime.datetime.strptime(req.exam_date, "%Y-%m-%d").date()
        today = datetime.date.today()
        days_remaining = (exam_dt - today).days
        if days_remaining <= 0:
            days_remaining = 14 # default fallback to 2 weeks
    except Exception:
        days_remaining = 14

    system_instruction = (
        "You are an expert academic advisor and time-management coach. "
        "Create custom, high-efficiency day-by-day study calendars for university exams."
    )
    
    prompt = (
        f"Create a custom study plan leading up to the exam on {req.exam_date} ({days_remaining} days remaining).\n"
        f"Subjects to study: {', '.join(req.subjects)}\n"
        f"Target study time per day: {req.daily_hours} hours.\n\n"
        f"CRITICAL FORMAT RULES:\n"
        f"Return ONLY a JSON object. Do not wrap in markdown tags.\n"
        f"The JSON object must contain exactly the following structure:\n"
        f'{{\n'
        f'  "overview": "string summarizing the strategy and pacing",\n'
        f'  "weekly_distribution": {{\n'
        f'     "subject_allocations": {{ "subject_name": "percentage_or_hours", ... }}\n'
        f'  }},\n'
        f'  "milestones": [ "milestone 1", "milestone 2", ... ],\n'
        f'  "schedule": [\n'
        f'     {{ "day": 1, "topic": "specific topic to study", "hours": number, "activity": "study/practice/revision" }},\n'
        f'     ...\n'
        f'  ]\n'
        f'}}\n\n'
        f"Pace the study realistically. Ensure the final 2-3 days before the exam are allocated strictly for full revisions and mock viva practice."
    )
    
    try:
        plan_json = generate_structured_json(prompt, system_instruction=system_instruction)
        
        # Save to database
        db_plan = models.StudyPlan(
            user_id=current_user.id,
            exam_date=req.exam_date,
            subjects=json.dumps(req.subjects),
            daily_hours=req.daily_hours,
            plan_content=json.dumps(plan_json)
        )
        db.add(db_plan)
        
        # Save to history
        db_history = models.History(
            user_id=current_user.id,
            action_type="planner",
            query=f"Generated exam plan for {', '.join(req.subjects)} (Exam: {req.exam_date})",
            response=f"Successfully generated a {days_remaining}-day study plan."
        )
        db.add(db_history)
        db.commit()
        db.refresh(db_plan)
        
        return StudyPlanResponse(
            id=db_plan.id,
            exam_date=db_plan.exam_date,
            subjects=req.subjects,
            daily_hours=db_plan.daily_hours,
            plan_content=plan_json
        )
        
    except Exception as e:
        print(f"Error generating study plan: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate study plan: {str(e)}"
        )

@router.get("/current", response_model=StudyPlanResponse)
def get_current_plan(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    plan = db.query(models.StudyPlan).filter(
        models.StudyPlan.user_id == current_user.id
    ).order_by(models.StudyPlan.created_at.desc()).first()
    
    if not plan:
        raise HTTPException(status_code=404, detail="No study plan found. Please generate one.")
        
    return StudyPlanResponse(
        id=plan.id,
        exam_date=plan.exam_date,
        subjects=json.loads(plan.subjects),
        daily_hours=plan.daily_hours,
        plan_content=json.loads(plan.plan_content)
    )
