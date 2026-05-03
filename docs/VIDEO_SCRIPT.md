# SkillSwap AI — 5-Minute Video Script
## Hackathon Submission

---

## PRODUCTION NOTES
- **Total Time:** 5:00 mins
- **Format:** Screen share + voiceover
- **Tone:** Confident, technical, conversational
- **Screen Layout:** Browser (app demo) + code editor side-by-side where noted

---

## SEGMENT 1: THE PROBLEM [0:00 – 0:50]

**[Show: Slide or plain dark screen with text]**

> "Here's a stat that stuck with me: 68% of workers say they need to reskill to stay relevant — but the average online course costs $800 and is built for the average person, not for *you*."

> "And here's the irony: the person sitting next to you probably knows exactly what you're trying to learn. They just have no way to share it, and no reason to."

> "That's the problem SkillSwap AI solves."

**[Show: Quick 3-bullet problem slide]** 

> "Traditional platforms are expensive, generic, and passive. We built something different: a peer economy where **knowledge is currency** — and AI makes every learning path personal."

---

## SEGMENT 2: THE BUILD [0:50 – 2:10]

**[Show: Architecture diagram from README]**

> "Let's talk tech. The stack is 100% Python and 100% free."

> "The backend is **FastAPI** — async, typed, and blazing fast. All data lives in **SQLite** for development, with a drop-in upgrade path to PostgreSQL for production."

**[Show: backend/ folder in code editor. Highlight main.py]**

> "Here's the heart of the API — clean separation of concerns: auth, skills, sessions, AI endpoints. All route handlers are under 20 lines. Pydantic schemas validate every request and response."

**[Show: ai_service.py, highlight `generate_curriculum` method]**

> "The AI layer connects to **Ollama running Llama 3.2 locally** — that means zero inference cost, zero data sent to third parties. We engineered a structured prompt that always returns valid JSON — with a smart fallback so the app works even when Ollama isn't running."

**[Show: frontend/src/ folder, highlight App.jsx]**

> "The frontend is React with Vite and Tailwind — fast builds, component-driven. Axios handles API calls with a shared JWT interceptor. Routing is React Router v6."

> "Total: about 2,000 lines of clean, documented code across 12 files."

---

## SEGMENT 3: THE DEMO [2:10 – 3:50]

**[Show: Browser — app running at localhost:3000]**

> "Let me show you the real thing."

**[Log in as demo@example.com]**

> "This is the dashboard — credits balance, upcoming sessions, quick stats. New users get 5 free credits to start learning immediately."

**[Navigate to Marketplace]**

> "Now onto the marketplace. I can now choose what topic I want to learn, which can be sorted out using the list, and then sign up for that class. I can also create a matching teacher for my journey. By clicking on this button, filling out the required info, the AI creates a match score by analyzing vectors in real time. A list of teachers ranked by match score are then shown. Sarah has a higher match score, so I will sign up for her class.

**[Navigate to Courses → Generate Curriculum]**

> "Now the crown jewel — the AI curriculum generator. I'll enter Python, beginner to intermediate, 4 weeks."

**[Submit form, show loading animation, then curriculum appears]**

> "In under 3 seconds, Llama 3.2 generated a complete week-by-week learning plan — topics, projects, milestones, resources. Every user gets a unique plan based on *their* start point and goal."

**[Scroll through curriculum]**

> "Week 1 builds foundations. Week 2 jumps into OOP. Week 3 hits real-world APIs. Week 4 is a capstone project. This would cost $800 on Coursera. Here it's instant, free, and personalized."

**[Navigate to Sessions]**

> "Sessions are tracked with status, teacher info, and meeting links. Completed sessions trigger automatic credit transfer — fully audited in the transactions table."

---

## SEGMENT 4: SCALABILITY [3:50 – 4:30]

**[Show: Architecture diagram again]**

> "We built this to scale. Right now it's a clean monolith — one FastAPI app, SQLite, local Ollama. That's the right call for a hackathon and early users."

> "At **10K users**: drop-in swap to PostgreSQL on Neon's free tier, add Redis caching for hot marketplace queries, and run multiple FastAPI workers behind Nginx."

> "At **100K users**: split into microservices — User service, Matching service, Session service. The AI layer moves to distributed Celery workers. The matching algorithm already outputs vectors, so plugging in ChromaDB or Pinecone is one import swap."

> "The key insight: **local AI gets cheaper as the model gets better**. We're not locked into OpenAI's pricing — Llama 4 will be faster and free."

---

## SEGMENT 5: BUSINESS MODEL [4:30 – 5:00]

**[Show: Simple 2x2 revenue table]**

> "Four revenue streams, all validated by existing markets."

> "**Freemium**: 5 credits/month free — upgrade to Premium at $9.99/month for unlimited sessions."

> "**Enterprise B2B**: Companies buy credit packs to reskill their teams. Think L&D budgets, but 10× cheaper than LinkedIn Learning."

> "**Certified Badges**: AI-proctored skill assessment — $19.99 per verified badge. Employers pay attention to these."

> "**Marketplace commission**: 10% on premium sessions priced above $10/hour."

> "Unit economics: $8 CAC, $120 LTV, 15:1 ratio. We reach profitability at Month 18 with network effects doing the heavy lifting."

**[Final frame — logo screen]**

> "SkillSwap AI. Learn anything. Teach everything. Ship it."

---

## RECORDING CHECKLIST

Before recording:
- [ ] `python seed_db.py` — fresh database with sample data
- [ ] `uvicorn main:app --reload` — backend running on :8000
- [ ] `npm run dev` — frontend running on :3000
- [ ] `ollama serve` — Ollama running (optional, fallback works)
- [ ] Close Slack, email notifications, etc.
- [ ] Set browser zoom to 90% for more screen space
- [ ] Use 1080p recording (no 4K — file size too large)

Demo flow:
1. Login (demo@example.com / password123)
2. Dashboard tour (15s)
3. Marketplace → Teacher card → AI Match (45s)
4. Courses → Generate Curriculum (60s) ← this is the money shot
5. Sessions overview (15s)
6. Architecture slide (30s)
7. Business model (30s)

**Total: ~5 minutes**
