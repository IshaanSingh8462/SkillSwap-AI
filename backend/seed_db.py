"""
Database seeding script - populate with sample data for demo
"""
from database import SessionLocal, engine, Base
from models import User, Skill, Course, Session, Review, Transaction
from auth import get_password_hash
from datetime import datetime, timedelta
import random

def seed_database():
    """Seed the database with sample data"""
    
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    try:
        # Clear existing data
        db.query(Review).delete()
        db.query(Transaction).delete()
        db.query(Session).delete()
        db.query(Course).delete()
        db.query(Skill).delete()
        db.query(User).delete()
        db.commit()
        
        print("Creating users...")
        
        # Create sample users
        users_data = [
            {
                "email": "sarah@example.com",
                "username": "sarah_codes",
                "full_name": "Sarah Johnson",
                "bio": "Full-stack developer with 5 years experience. Love teaching Python and React!",
                "credits": 15,
                "rating": 4.8,
                "total_sessions_taught": 23,
                "total_sessions_learned": 8
            },
            {
                "email": "mike@example.com",
                "username": "mike_design",
                "full_name": "Mike Chen",
                "bio": "UX/UI designer passionate about creating beautiful, user-friendly interfaces.",
                "credits": 12,
                "rating": 4.9,
                "total_sessions_taught": 31,
                "total_sessions_learned": 5
            },
            {
                "email": "alex@example.com",
                "username": "alex_data",
                "full_name": "Alex Rodriguez",
                "bio": "Data scientist specializing in machine learning and data visualization.",
                "credits": 8,
                "rating": 4.7,
                "total_sessions_taught": 18,
                "total_sessions_learned": 12
            },
            {
                "email": "emma@example.com",
                "username": "emma_marketing",
                "full_name": "Emma Watson",
                "bio": "Digital marketing expert with focus on SEO and content strategy.",
                "credits": 10,
                "rating": 4.6,
                "total_sessions_taught": 15,
                "total_sessions_learned": 10
            },
            {
                "email": "demo@example.com",
                "username": "demo_user",
                "full_name": "Demo User",
                "bio": "New to SkillSwap, eager to learn!",
                "credits": 5,
                "rating": 0.0,
                "total_sessions_taught": 0,
                "total_sessions_learned": 0
            }
        ]
        
        users = []
        for user_data in users_data:
            user = User(
                email=user_data["email"],
                username=user_data["username"],
                full_name=user_data["full_name"],
                bio=user_data["bio"],
                hashed_password=get_password_hash("password123"),
                credits=user_data["credits"],
                rating=user_data["rating"],
                total_sessions_taught=user_data["total_sessions_taught"],
                total_sessions_learned=user_data["total_sessions_learned"]
            )
            db.add(user)
            users.append(user)
        
        db.commit()
        print(f"✓ Created {len(users)} users")
        
        # Create skills
        print("Creating skills...")
        
        skills_data = [
            # Sarah's skills
            {"user_idx": 0, "name": "Python Programming", "category": "Programming", "level": "expert", "teach": True},
            {"user_idx": 0, "name": "React.js", "category": "Web Development", "level": "advanced", "teach": True},
            {"user_idx": 0, "name": "FastAPI", "category": "Backend", "level": "advanced", "teach": True},
            {"user_idx": 0, "name": "Machine Learning", "category": "AI/ML", "level": "intermediate", "teach": False, "learn": True},
            
            # Mike's skills
            {"user_idx": 1, "name": "UI/UX Design", "category": "Design", "level": "expert", "teach": True},
            {"user_idx": 1, "name": "Figma", "category": "Design Tools", "level": "expert", "teach": True},
            {"user_idx": 1, "name": "User Research", "category": "Design", "level": "advanced", "teach": True},
            {"user_idx": 1, "name": "JavaScript", "category": "Programming", "level": "intermediate", "teach": False, "learn": True},
            
            # Alex's skills
            {"user_idx": 2, "name": "Machine Learning", "category": "AI/ML", "level": "expert", "teach": True},
            {"user_idx": 2, "name": "Data Visualization", "category": "Data Science", "level": "advanced", "teach": True},
            {"user_idx": 2, "name": "Python Programming", "category": "Programming", "level": "advanced", "teach": True},
            {"user_idx": 2, "name": "SQL", "category": "Database", "level": "expert", "teach": True},
            
            # Emma's skills
            {"user_idx": 3, "name": "SEO", "category": "Marketing", "level": "expert", "teach": True},
            {"user_idx": 3, "name": "Content Marketing", "category": "Marketing", "level": "advanced", "teach": True},
            {"user_idx": 3, "name": "Google Analytics", "category": "Analytics", "level": "advanced", "teach": True},
            {"user_idx": 3, "name": "Graphic Design", "category": "Design", "level": "beginner", "teach": False, "learn": True},
            
            # Demo user's skills
            {"user_idx": 4, "name": "JavaScript", "category": "Programming", "level": "beginner", "teach": False, "learn": True},
            {"user_idx": 4, "name": "Web Design", "category": "Design", "level": "beginner", "teach": False, "learn": True},
        ]
        
        for skill_data in skills_data:
            skill = Skill(
                user_id=users[skill_data["user_idx"]].id,
                name=skill_data["name"],
                category=skill_data["category"],
                proficiency_level=skill_data["level"],
                can_teach=skill_data.get("teach", False),
                wants_to_learn=skill_data.get("learn", False),
                description=f"Passionate about {skill_data['name']}"
            )
            db.add(skill)
        
        db.commit()
        print(f"✓ Created {len(skills_data)} skills")
        
        # Create sample sessions
        print("Creating sessions...")
        
        sessions_data = [
            {
                "teacher_idx": 0,
                "student_idx": 4,
                "skill": "Python Programming",
                "time_offset": 2,  # days from now
                "status": "scheduled"
            },
            {
                "teacher_idx": 1,
                "student_idx": 4,
                "skill": "UI/UX Design",
                "time_offset": 5,
                "status": "scheduled"
            },
            {
                "teacher_idx": 0,
                "student_idx": 3,
                "skill": "React.js",
                "time_offset": -3,  # 3 days ago
                "status": "completed"
            },
            {
                "teacher_idx": 2,
                "student_idx": 0,
                "skill": "Machine Learning",
                "time_offset": -7,
                "status": "completed"
            }
        ]
        
        for session_data in sessions_data:
            session = Session(
                teacher_id=users[session_data["teacher_idx"]].id,
                student_id=users[session_data["student_idx"]].id,
                skill_name=session_data["skill"],
                scheduled_time=datetime.utcnow() + timedelta(days=session_data["time_offset"]),
                duration_minutes=60,
                status=session_data["status"],
                meeting_link="https://meet.skillswap.ai/session-" + str(random.randint(1000, 9999))
            )
            db.add(session)
        
        db.commit()
        print(f"✓ Created {len(sessions_data)} sessions")
        
        # Create sample reviews
        print("Creating reviews...")
        
        # Get completed sessions
        completed_sessions = db.query(Session).filter(Session.status == "completed").all()
        
        review_comments = [
            "Excellent teacher! Very patient and knowledgeable.",
            "Great session, learned a lot in just one hour.",
            "Clear explanations and good examples. Highly recommend!",
            "Very helpful and answered all my questions.",
        ]
        
        for session in completed_sessions:
            review = Review(
                session_id=session.id,
                reviewer_id=session.student_id,
                reviewee_id=session.teacher_id,
                rating=random.randint(4, 5),
                comment=random.choice(review_comments)
            )
            db.add(review)
        
        db.commit()
        print(f"✓ Created {len(completed_sessions)} reviews")
        
        # Create sample course for demo user
        print("Creating sample curriculum...")
        
        sample_curriculum = {
            "overview": "A comprehensive 4-week journey from beginner to intermediate in Python Programming. This curriculum combines theory, hands-on practice, and real-world projects to ensure mastery.",
            "weeks": [
                {
                    "week": 1,
                    "theme": "Week 1: Foundations of Python",
                    "objectives": [
                        "Understand Python syntax and basic data types",
                        "Learn control flow and loops",
                        "Master functions and modules"
                    ],
                    "topics": [
                        "Variables, data types, and operators",
                        "Conditional statements and loops",
                        "Functions and scope",
                        "Working with lists and dictionaries"
                    ],
                    "practice_projects": [
                        "Build a calculator program",
                        "Create a to-do list application",
                        "Solve 10 coding challenges"
                    ],
                    "estimated_hours": 10
                },
                {
                    "week": 2,
                    "theme": "Week 2: Object-Oriented Programming",
                    "objectives": [
                        "Understand OOP principles",
                        "Create and use classes",
                        "Implement inheritance and polymorphism"
                    ],
                    "topics": [
                        "Classes and objects",
                        "Inheritance and composition",
                        "Magic methods and properties",
                        "Design patterns basics"
                    ],
                    "practice_projects": [
                        "Build a banking system simulation",
                        "Create a game with OOP structure",
                        "Design a library management system"
                    ],
                    "estimated_hours": 12
                }
            ],
            "milestones": [
                "Week 1: Complete foundational concepts",
                "Week 3: Build intermediate projects",
                "Week 4: Achieve intermediate proficiency"
            ],
            "resources": [
                "Official Python documentation",
                "Real Python tutorials",
                "LeetCode practice problems",
                "Python community forums"
            ]
        }
        
        course = Course(
            student_id=users[4].id,  # Demo user
            skill_name="Python Programming",
            current_level="beginner",
            target_level="intermediate",
            curriculum=sample_curriculum,
            duration_weeks=4,
            progress=25,
            status="active"
        )
        db.add(course)
        db.commit()
        print("✓ Created sample curriculum")
        
        print("\n" + "="*50)
        print("DATABASE SEEDED SUCCESSFULLY!")
        print("="*50)
        print("\nSample Accounts:")
        print("-" * 50)
        for user in users:
            print(f"Email: {user.email}")
            print(f"Password: password123")
            print(f"Credits: {user.credits}")
            print("-" * 50)
        
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
