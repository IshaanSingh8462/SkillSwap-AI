"""
Pydantic schemas for request/response validation
"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


# ============= USER SCHEMAS =============

class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str
    full_name: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    full_name: str
    bio: str = ""
    credits: int
    rating: float
    total_sessions_taught: int
    total_sessions_learned: int
    created_at: datetime
    
    class Config:
        orm_mode = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# ============= SKILL SCHEMAS =============

class SkillCreate(BaseModel):
    name: str
    category: str
    proficiency_level: str
    can_teach: bool = False
    wants_to_learn: bool = False
    description: str = ""


class SkillResponse(BaseModel):
    id: int
    user_id: int
    name: str
    category: str
    proficiency_level: str
    can_teach: bool
    wants_to_learn: bool
    description: str
    created_at: datetime
    teacher_name: Optional[str] = None
    teacher_username: Optional[str] = None

    class Config:
        orm_mode = True


# ============= COURSE SCHEMAS =============

class CourseCreate(BaseModel):
    skill_name: str
    current_level: str
    target_level: str
    duration_weeks: int = 4


class CourseResponse(BaseModel):
    id: int
    student_id: int
    skill_name: str
    current_level: str
    target_level: str
    curriculum: Dict[str, Any]
    duration_weeks: int
    progress: int
    status: str
    created_at: datetime
    
    class Config:
        orm_mode = True


# ============= SESSION SCHEMAS =============

class SessionCreate(BaseModel):
    teacher_id: int
    skill_name: str
    scheduled_time: datetime
    duration_minutes: int = 60


class SessionResponse(BaseModel):
    id: int
    teacher_id: int
    student_id: int
    skill_name: str
    scheduled_time: datetime
    duration_minutes: int
    status: str
    meeting_link: str
    notes: str
    created_at: datetime
    
    class Config:
        orm_mode = True


# ============= TRANSACTION SCHEMAS =============

class TransactionResponse(BaseModel):
    id: int
    from_user_id: int
    to_user_id: int
    amount: int
    transaction_type: str
    created_at: datetime
    
    class Config:
        orm_mode = True


# ============= REVIEW SCHEMAS =============

class ReviewCreate(BaseModel):
    session_id: int
    rating: int = Field(..., ge=1, le=5)
    comment: str = ""


class ReviewResponse(BaseModel):
    id: int
    session_id: int
    reviewer_id: int
    reviewee_id: int
    rating: int
    comment: str
    created_at: datetime
    
    class Config:
        orm_mode = True


# ============= AI SCHEMAS =============

class MatchRequest(BaseModel):
    skill_name: str
    student_level: str


class MatchResponse(BaseModel):
    user_id: int
    username: str
    full_name: str
    rating: float
    total_sessions_taught: int
    match_score: float
    reasons: List[str]
