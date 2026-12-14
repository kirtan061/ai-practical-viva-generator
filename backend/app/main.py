import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from .database.connection import engine, Base, SessionLocal
from .database import models
from .api import auth, upload, chat, mcq, viva, practical, summary, flashcards, planner, dashboard, history, admin

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="🎓 AcademiQ AI API",
    version="1.0.0",
    description="Backend services for AcademiQ AI education platform."
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from .services.ai_service import active_dataset_var

@app.middleware("http")
async def active_dataset_middleware(request, call_next):
    dataset = request.headers.get("X-Active-Dataset")
    token = active_dataset_var.set(dataset)
    try:
        response = await call_next(request)
        return response
    finally:
        active_dataset_var.reset(token)

# Include Routers
app.include_router(auth.router)
app.include_router(upload.router)
app.include_router(chat.router)
app.include_router(mcq.router)
app.include_router(viva.router)
app.include_router(practical.router)
app.include_router(summary.router)
app.include_router(flashcards.router)
app.include_router(planner.router)
app.include_router(dashboard.router)
app.include_router(history.router)
app.include_router(admin.router)

# Initialize database with seed data (e.g., standard engineering subjects)
from .services.seed_datasets import seed_academic_datasets

@app.on_event("startup")
def seed_database():
    # 1. Seed Vector Store with research datasets
    try:
        seed_academic_datasets()
        print("Dataset vector store seeded successfully.")
    except Exception as e:
        print(f"Error seeding vector store datasets: {e}")

    # 2. Seed database relational tables
    db = SessionLocal()
    try:
        subjects_data = [
            {"name": "Computer Science & Engineering", "code": "CSE-101"},
            {"name": "Data Structures & Algorithms", "code": "CSE-201"},
            {"name": "Operating Systems & Networking", "code": "CSE-302"},
            {"name": "Database Management Systems", "code": "CSE-304"},
            {"name": "Digital Electronics", "code": "ECE-101"},
            {"name": "Physics Laboratory", "code": "PHY-101"},
        ]
        for item in subjects_data:
            existing = db.query(models.Subject).filter(models.Subject.code == item["code"]).first()
            if not existing:
                subject = models.Subject(name=item["name"], code=item["code"])
                db.add(subject)
        db.commit()
        print("Database seed subjects created successfully.")
    except Exception as e:
        print(f"Error seeding database: {e}")
    finally:
        db.close()

@app.get("/")
def read_root():
    return {
        "status": "online",
        "app": "AI Practical & Viva Generator Backend Service",
        "documentation": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
