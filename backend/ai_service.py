"""
AI Service - Curriculum generation and teacher matching
Uses Ollama for local LLM inference (with fallback to mock data for demo)
"""
import httpx
import json
from typing import List, Dict, Any
from datetime import datetime, timedelta
import random


class AIService:
    """AI service for curriculum generation and teacher matching"""
    
    def __init__(self, ollama_url: str = "http://localhost:11434"):
        self.ollama_url = ollama_url
        self.model = "llama3.2:3b"  # Using smaller model for speed
        
    async def _call_ollama(self, prompt: str) -> str:
        """Call Ollama API"""
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    f"{self.ollama_url}/api/generate",
                    json={
                        "model": self.model,
                        "prompt": prompt,
                        "stream": False
                    }
                )
                
                if response.status_code == 200:
                    result = response.json()
                    return result.get("response", "")
                else:
                    return None
        except Exception as e:
            print(f"Ollama error: {e}")
            return None
    
    async def generate_curriculum(
        self,
        skill_name: str,
        current_level: str,
        target_level: str,
        duration_weeks: int = 4
    ) -> Dict[str, Any]:
        """Generate a personalized learning curriculum"""
        
        prompt = f"""You are an expert curriculum designer. Create a detailed {duration_weeks}-week learning plan for:

Skill: {skill_name}
Current Level: {current_level}
Target Level: {target_level}

Generate a JSON curriculum with this exact structure:
{{
  "overview": "Brief description of the learning journey",
  "weeks": [
    {{
      "week": 1,
      "theme": "Week theme",
      "objectives": ["objective 1", "objective 2"],
      "topics": ["topic 1", "topic 2", "topic 3"],
      "practice_projects": ["project 1", "project 2"],
      "estimated_hours": 10
    }}
  ],
  "milestones": ["milestone 1", "milestone 2", "milestone 3"],
  "resources": ["resource 1", "resource 2"]
}}

Only return valid JSON, no explanations."""

        # Try Ollama first
        response = await self._call_ollama(prompt)
        
        if response:
            try:
                # Extract JSON from response
                json_start = response.find("{")
                json_end = response.rfind("}") + 1
                if json_start != -1 and json_end > json_start:
                    json_str = response[json_start:json_end]
                    curriculum = json.loads(json_str)
                    return curriculum
            except json.JSONDecodeError:
                pass
        
        # Fallback: Generate mock curriculum
        return self._generate_mock_curriculum(skill_name, current_level, target_level, duration_weeks)
    
    def _generate_mock_curriculum(
        self,
        skill_name: str,
        current_level: str,
        target_level: str,
        duration_weeks: int
    ) -> Dict[str, Any]:
        """Generate a mock curriculum (fallback when Ollama is not available)"""
        
        weeks = []
        for i in range(duration_weeks):
            week_num = i + 1
            weeks.append({
                "week": week_num,
                "theme": f"Week {week_num}: {self._get_week_theme(skill_name, week_num, duration_weeks)}",
                "objectives": [
                    f"Master fundamental concepts of {skill_name}",
                    f"Build practical skills through hands-on projects",
                    f"Develop problem-solving abilities"
                ],
                "topics": [
                    f"{skill_name} fundamentals - Part {week_num}",
                    f"Practical applications and use cases",
                    f"Best practices and common patterns",
                    f"Real-world examples and case studies"
                ],
                "practice_projects": [
                    f"Project {week_num}.1: Build a {skill_name} application",
                    f"Project {week_num}.2: Solve {skill_name} challenges",
                    f"Weekly coding exercises"
                ],
                "estimated_hours": 8 + (week_num * 2)
            })
        
        return {
            "overview": f"A comprehensive {duration_weeks}-week journey from {current_level} to {target_level} in {skill_name}. This curriculum combines theory, hands-on practice, and real-world projects to ensure mastery.",
            "weeks": weeks,
            "milestones": [
                f"Week {duration_weeks//3}: Complete foundational concepts",
                f"Week {duration_weeks*2//3}: Build intermediate projects",
                f"Week {duration_weeks}: Achieve {target_level} proficiency"
            ],
            "resources": [
                f"Official {skill_name} documentation",
                f"Interactive {skill_name} tutorials",
                f"Community forums and support groups",
                f"Practice problem sets and challenges"
            ],
            "generated_by": "SkillSwap AI",
            "generated_at": datetime.utcnow().isoformat()
        }
    
    def _get_week_theme(self, skill_name: str, week: int, total_weeks: int) -> str:
        """Get theme for a specific week"""
        progress = week / total_weeks
        
        if progress <= 0.33:
            return f"Foundations of {skill_name}"
        elif progress <= 0.66:
            return f"Intermediate {skill_name} Concepts"
        else:
            return f"Advanced {skill_name} Mastery"
    
    async def match_teachers(
        self,
        skill_name: str,
        student_level: str,
        teachers: List[Any],
        db: Any
    ) -> List[Dict[str, Any]]:
        """Match student with best teachers using AI ranking"""
        
        matches = []
        
        for teacher in teachers:
            # Calculate match score based on multiple factors
            score = 0.0
            reasons = []
            
            # Factor 1: Teacher rating (0-5 stars -> 0-30 points)
            if teacher.rating > 0:
                score += teacher.rating * 6
                if teacher.rating >= 4.5:
                    reasons.append("⭐ Highly rated teacher")
            
            # Factor 2: Teaching experience (0-30 points)
            experience_score = min(teacher.total_sessions_taught * 2, 30)
            score += experience_score
            if teacher.total_sessions_taught > 10:
                reasons.append(f"📚 Taught {teacher.total_sessions_taught}+ sessions")
            
            # Factor 3: Skill match (0-40 points)
            teacher_skills = [s for s in teacher.skills if s.can_teach]
            skill_match = any(skill_name.lower() in s.name.lower() for s in teacher_skills)
            if skill_match:
                score += 40
                reasons.append(f"✓ Expert in {skill_name}")
                
                # Bonus for proficiency level
                for skill in teacher_skills:
                    if skill_name.lower() in skill.name.lower():
                        if skill.proficiency_level in ["expert", "advanced"]:
                            score += 10
                            reasons.append(f"🎓 {skill.proficiency_level.title()} level")
            
            if not reasons:
                reasons.append("Available teacher")

            # Normalize to 0-100
            max_possible = 110.0
            normalized = min(round((score / max_possible) * 100, 1), 99.9)

            matches.append({
                "user_id": teacher.id,
                "username": teacher.username,
                "full_name": teacher.full_name,
                "rating": teacher.rating,
                "total_sessions_taught": teacher.total_sessions_taught,
                "match_score": normalized,
                "reasons": reasons
            })

        # Sort by match score (highest first)
        matches.sort(key=lambda x: x["match_score"], reverse=True)
        
        return matches
    
    async def generate_quiz(self, skill_name: str, level: str, num_questions: int = 5) -> Dict[str, Any]:
        """Generate a skill assessment quiz"""
        
        prompt = f"""Generate a {num_questions}-question quiz for {skill_name} at {level} level.

Return JSON format:
{{
  "questions": [
    {{
      "question": "Question text",
      "options": ["A", "B", "C", "D"],
      "correct_answer": 0,
      "explanation": "Why this is correct"
    }}
  ]
}}

Only return valid JSON."""

        response = await self._call_ollama(prompt)
        
        if response:
            try:
                json_start = response.find("{")
                json_end = response.rfind("}") + 1
                if json_start != -1 and json_end > json_start:
                    quiz = json.loads(response[json_start:json_end])
                    return quiz
            except json.JSONDecodeError:
                pass
        
        # Fallback mock quiz
        return {
            "questions": [
                {
                    "question": f"What is a key concept in {skill_name}?",
                    "options": [
                        "Fundamental principle A",
                        "Advanced technique B",
                        "Common practice C",
                        "All of the above"
                    ],
                    "correct_answer": 3,
                    "explanation": f"All these concepts are important in {skill_name}"
                }
                for _ in range(num_questions)
            ]
        }
