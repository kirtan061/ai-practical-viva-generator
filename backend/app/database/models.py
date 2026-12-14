import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, Float
from sqlalchemy.orm import relationship
from .connection import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="user") # 'user' or 'admin'
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    uploads = relationship("Upload", back_populates="owner", cascade="all, delete-orphan")
    history = relationship("History", back_populates="user", cascade="all, delete-orphan")
    study_plans = relationship("StudyPlan", back_populates="user", cascade="all, delete-orphan")
    analytics = relationship("Analytics", back_populates="user", cascade="all, delete-orphan")

class Subject(Base):
    __tablename__ = "subjects"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    code = Column(String, unique=True, index=True, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    uploads = relationship("Upload", back_populates="subject")
    assignments = relationship("Assignment", back_populates="subject")

class Upload(Base):
    __tablename__ = "uploads"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    filepath = Column(String, nullable=False)
    file_type = Column(String, nullable=False) # 'pdf', 'docx', 'pptx', 'txt', 'image'
    text_content = Column(Text, nullable=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    owner = relationship("User", back_populates="uploads")
    subject = relationship("Subject", back_populates="uploads")
    mcqs = relationship("MCQ", back_populates="upload", cascade="all, delete-orphan")
    viva = relationship("Viva", back_populates="upload", cascade="all, delete-orphan")
    notes = relationship("Note", back_populates="upload", cascade="all, delete-orphan")

class History(Base):
    __tablename__ = "history"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    action_type = Column(String, nullable=False) # 'chat', 'mcq', 'viva', 'practical', 'summary', 'flashcards', 'planner', 'assignment', 'code'
    query = Column(Text, nullable=False)
    response = Column(Text, nullable=False)
    is_bookmarked = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="history")

class MCQ(Base):
    __tablename__ = "mcqs"
    
    id = Column(Integer, primary_key=True, index=True)
    upload_id = Column(Integer, ForeignKey("uploads.id"), nullable=True)
    question = Column(Text, nullable=False)
    options = Column(Text, nullable=False) # JSON-serialized list of 4 options
    correct_answer = Column(String, nullable=False) # e.g. "A", "B", "C", "D"
    explanation = Column(Text, nullable=True)
    difficulty = Column(String, default="Medium") # 'Easy', 'Medium', 'Hard'
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    upload = relationship("Upload", back_populates="mcqs")

class Viva(Base):
    __tablename__ = "viva"
    
    id = Column(Integer, primary_key=True, index=True)
    upload_id = Column(Integer, ForeignKey("uploads.id"), nullable=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    difficulty = Column(String, default="Medium") # 'Easy', 'Medium', 'Hard'
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    upload = relationship("Upload", back_populates="viva")

class Note(Base):
    __tablename__ = "notes"
    
    id = Column(Integer, primary_key=True, index=True)
    upload_id = Column(Integer, ForeignKey("uploads.id"), nullable=True)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    type = Column(String, nullable=False) # 'short', 'revision', '5min', 'night_before'
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    upload = relationship("Upload", back_populates="notes")

class StudyPlan(Base):
    __tablename__ = "study_plans"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    exam_date = Column(String, nullable=False)
    subjects = Column(Text, nullable=False) # JSON-serialized list of subjects
    daily_hours = Column(Float, nullable=False)
    plan_content = Column(Text, nullable=False) # JSON-serialized weekly/daily plan
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="study_plans")

class Assignment(Base):
    __tablename__ = "assignments"
    
    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=True)
    topic = Column(String, nullable=False)
    type = Column(String, nullable=False) # 'assignment', 'report', 'synopsis', 'experiment'
    generated_content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    subject = relationship("Subject", back_populates="assignments")

class Analytics(Base):
    __tablename__ = "analytics"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    study_hours = Column(Float, default=0.0)
    progress_percentage = Column(Float, default=0.0)
    weak_topics = Column(Text, default="[]") # JSON list of weak topics
    performance_history = Column(Text, default="[]") # JSON list of score entries
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="analytics")
