"""
SkillSwap AI - Backend API
"""
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session as DBSession
from typing import List, Optional
from datetime import datetime
import os

from database import engine, Base, get_db
from models import User, Skill, Course, Session as SessionModel, Transaction, Review
from schemas import (
    UserCreate, UserLogin, UserResponse, Token,
    SkillCreate, SkillResponse,
    CourseCreate, CourseResponse,
    SessionCreate, SessionResponse,
    ReviewCreate, ReviewResponse,
    MatchRequest, MatchResponse
)
from auth import create_access_token, verify_token, get_password_hash, verify_password
from ai_service import AIService

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="SkillSwap AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()
ai_service = AIService()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: DBSession = Depends(get_db)
):
    token = credentials.credentials
    payload = verify_token(token)
    if payload is None:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    user = db.query(User).filter(User.id == int(payload.get("sub"))).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user


# ── Health ────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "SkillSwap AI API", "status": "ok"}


# ── Auth ──────────────────────────────────────────────

@app.post("/api/auth/register", response_model=Token)
def register(user_data: UserCreate, db: DBSession = Depends(get_db)):
    if db.query(User).filter(User.email == user_data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(
        email=user_data.email,
        username=user_data.username,
        hashed_password=get_password_hash(user_data.password),
        full_name=user_data.full_name,
        credits=5,
    )
    db.add(user); db.commit(); db.refresh(user)
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer", "user": UserResponse.from_orm(user)}


@app.post("/api/auth/login", response_model=Token)
def login(credentials: UserLogin, db: DBSession = Depends(get_db)):
    user = db.query(User).filter(User.email == credentials.email).first()
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer", "user": UserResponse.from_orm(user)}


@app.get("/api/auth/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse.from_orm(current_user)


# ── Skills ────────────────────────────────────────────

@app.post("/api/skills", response_model=SkillResponse)
def create_skill(skill_data: SkillCreate, current_user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    skill = Skill(
        user_id=current_user.id,
        name=skill_data.name,
        category=skill_data.category,
        proficiency_level=skill_data.proficiency_level,
        can_teach=skill_data.can_teach,
        wants_to_learn=skill_data.wants_to_learn,
        description=skill_data.description,
    )
    db.add(skill); db.commit(); db.refresh(skill)
    return SkillResponse.from_orm(skill)


# Rich descriptions per skill
SKILL_DESCRIPTIONS = {
    "python programming": "Cover OOP, data structures, decorators, generators, async programming, and real-world project patterns.",
    "react.js": "Build dynamic UIs with hooks, context, Redux, routing, performance optimization, and component design patterns.",
    "fastapi": "Create production APIs with dependency injection, auth, background tasks, WebSockets, and OpenAPI docs.",
    "machine learning": "Regression, classification, clustering, neural networks, model evaluation, scikit-learn, and PyTorch basics.",
    "ui/ux design": "User research, wireframing, prototyping, accessibility, design systems, and usability testing techniques.",
    "figma": "Components, auto-layout, variables, prototyping, developer handoff, and building scalable design systems.",
    "user research": "Interviews, surveys, usability tests, affinity mapping, personas, and turning insights into design decisions.",
    "data visualization": "Charts, dashboards, D3.js, matplotlib, storytelling with data, and choosing the right visual for your data.",
    "sql": "Joins, subqueries, window functions, indexing, query optimization, and database schema design.",
    "seo": "Keyword research, on-page optimization, technical SEO, link building, Core Web Vitals, and analytics.",
    "content marketing": "Content strategy, copywriting, SEO writing, distribution channels, measuring ROI, and audience building.",
    "google analytics": "GA4 setup, event tracking, custom reports, funnel analysis, attribution models, and data-driven decisions.",
    "javascript": "ES6+, closures, promises, async/await, DOM manipulation, modules, and modern JS patterns.",
    "web design": "HTML/CSS, responsive design, Flexbox, Grid, animations, accessibility, and design-to-code workflows.",
}

def get_skill_description(skill_name: str, default_desc: str) -> str:
    key = skill_name.lower().strip()
    return SKILL_DESCRIPTIONS.get(key, default_desc or f"Learn {skill_name} from an experienced practitioner through hands-on sessions.")

@app.get("/api/skills/marketplace", response_model=List[SkillResponse])
def get_marketplace(category: Optional[str] = None, db: DBSession = Depends(get_db)):
    q = db.query(Skill, User).join(User, Skill.user_id == User.id).filter(Skill.can_teach == True)
    if category:
        q = q.filter(Skill.category == category)
    results = []
    for skill, user in q.all():
        data = SkillResponse.from_orm(skill)
        data.teacher_name = user.full_name
        data.teacher_username = user.username
        data.description = get_skill_description(skill.name, skill.description)
        results.append(data)
    return results


@app.get("/api/skills/my-skills", response_model=List[SkillResponse])
def get_my_skills(current_user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    skills = db.query(Skill).filter(Skill.user_id == current_user.id).all()
    return [SkillResponse.from_orm(s) for s in skills]


# ── AI ────────────────────────────────────────────────

@app.get("/api/courses/my-courses", response_model=List[CourseResponse])
def get_my_courses(current_user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    courses = db.query(Course).filter(Course.student_id == current_user.id).order_by(Course.created_at.desc()).all()
    return [CourseResponse.from_orm(c) for c in courses]


@app.post("/api/ai/generate-curriculum", response_model=CourseResponse)
async def generate_curriculum(course_data: CourseCreate, current_user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    curriculum = await ai_service.generate_curriculum(
        skill_name=course_data.skill_name,
        current_level=course_data.current_level,
        target_level=course_data.target_level,
        duration_weeks=course_data.duration_weeks,
    )
    course = Course(
        student_id=current_user.id,
        skill_name=course_data.skill_name,
        current_level=course_data.current_level,
        target_level=course_data.target_level,
        curriculum=curriculum,
        duration_weeks=course_data.duration_weeks,
        status="active",
    )
    db.add(course); db.commit(); db.refresh(course)
    return CourseResponse.from_orm(course)


@app.post("/api/ai/match-teacher", response_model=List[MatchResponse])
async def match_teacher(match_request: MatchRequest, current_user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    teachers = (
        db.query(User)
        .join(Skill)
        .filter(
            Skill.name.ilike(f"%{match_request.skill_name}%"),
            Skill.can_teach == True,
            User.id != current_user.id,
        )
        .all()
    )
    if not teachers:
        return []
    matches = await ai_service.match_teachers(match_request.skill_name, match_request.student_level, teachers, db)
    return matches[:5]


# ── Sessions ──────────────────────────────────────────

@app.post("/api/sessions", response_model=SessionResponse)
def create_session(session_data: SessionCreate, current_user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    if current_user.credits < 1:
        raise HTTPException(status_code=400, detail="Insufficient credits")
    session = SessionModel(
        teacher_id=session_data.teacher_id,
        student_id=current_user.id,
        skill_name=session_data.skill_name,
        scheduled_time=session_data.scheduled_time,
        duration_minutes=session_data.duration_minutes,
        status="scheduled",
        meeting_link=f"https://meet.jit.si/skillswap-{current_user.id}-{session_data.teacher_id}",
    )
    db.add(session); db.commit(); db.refresh(session)
    return SessionResponse.from_orm(session)


@app.get("/api/sessions/my-sessions", response_model=List[SessionResponse])
def get_my_sessions(current_user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    sessions = db.query(SessionModel).filter(
        (SessionModel.teacher_id == current_user.id) | (SessionModel.student_id == current_user.id)
    ).all()
    return [SessionResponse.from_orm(s) for s in sessions]


@app.patch("/api/sessions/{session_id}/complete")
def complete_session(session_id: int, current_user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    session = db.query(SessionModel).filter(SessionModel.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.teacher_id != current_user.id and session.student_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    if session.status == "completed":
        raise HTTPException(status_code=400, detail="Already completed")
    session.status = "completed"
    student = db.query(User).filter(User.id == session.student_id).first()
    teacher = db.query(User).filter(User.id == session.teacher_id).first()
    credits = max(1, session.duration_minutes // 60)
    student.credits = max(0, student.credits - credits)
    teacher.credits += credits
    teacher.total_sessions_taught += 1
    student.total_sessions_learned += 1
    t = Transaction(from_user_id=session.student_id, to_user_id=session.teacher_id,
                    amount=credits, session_id=session.id, transaction_type="session_payment")
    db.add(t); db.commit()
    return {"message": "Session completed", "credits_transferred": credits}


# ── Reviews ───────────────────────────────────────────

@app.post("/api/reviews", response_model=ReviewResponse)
def create_review(review_data: ReviewCreate, current_user: User = Depends(get_current_user), db: DBSession = Depends(get_db)):
    session = db.query(SessionModel).filter(SessionModel.id == review_data.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.student_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only students can review")
    review = Review(
        session_id=review_data.session_id,
        reviewer_id=current_user.id,
        reviewee_id=session.teacher_id,
        rating=review_data.rating,
        comment=review_data.comment,
    )
    db.add(review); db.commit(); db.refresh(review)
    return ReviewResponse.from_orm(review)


# ── Stats ─────────────────────────────────────────────

@app.get("/api/stats")
def get_stats(db: DBSession = Depends(get_db)):
    return {
        "total_users": db.query(User).count(),
        "total_skills": db.query(Skill).count(),
        "total_sessions": db.query(SessionModel).count(),
        "completed_sessions": db.query(SessionModel).filter(SessionModel.status == "completed").count(),
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
