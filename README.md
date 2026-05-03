# SkillSwap AI 🤖

> **Learn anything. Teach everything.** — AI-powered peer-to-peer skill exchange platform.

## 🎯 The Problem

**68% of workers feel they need to reskill**, but face major barriers:
- Traditional courses cost **$500–$2,000** and are often too generic
- No accountability — dropout rates exceed **90%** on MOOCs
- Skills verification is subjective and not trusted by employers
- There's no mechanism to monetize expertise you already have

## 💡 The Solution

SkillSwap AI is a **credit-based peer exchange** where:
1. You **teach** skills you have → earn credits
2. Use credits to **learn** from others
3. **AI generates** a personalized curriculum for you
4. **AI matches** you with the perfect teacher

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│              React 18 + Tailwind CSS + Vite                 │
│   Dashboard │ Marketplace │ Courses │ Sessions │ Profile    │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTP / REST API
┌─────────────────────▼───────────────────────────────────────┐
│                     BACKEND                                 │
│              Python FastAPI + SQLAlchemy                    │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │  Auth    │ │ Skills   │ │ Sessions │ │  AI Service  │  │
│  │  (JWT)   │ │ Matching │ │ Booking  │ │  (Ollama)    │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │
└──────────────────────────────┬──────────────────────────────┘
                               │
          ┌────────────────────┼─────────────────────┐
          ▼                    ▼                     ▼
   ┌─────────────┐    ┌──────────────────┐   ┌─────────────┐
   │   SQLite    │    │  Ollama (local)  │   │  Jitsi Meet │
   │  Database   │    │  Llama 3.2:3B    │   │   (Video)   │
   └─────────────┘    └──────────────────┘   └─────────────┘
```

## 🛠️ Tech Stack (100% Free & Open Source)

| Layer | Technology | Why |
|-------|-----------|-----|
| Frontend | React 18 + Tailwind CSS | Fast, modern, responsive UI |
| Backend | Python FastAPI | Async, typed, auto-generates docs |
| Database | SQLite → PostgreSQL | Simple dev, scalable prod |
| ORM | SQLAlchemy 2.0 | Type-safe, powerful queries |
| Auth | JWT (python-jose) | Stateless, secure, scalable |
| AI Engine | Ollama + Llama 3.2:3B | Local LLM, 100% free, private |
| AI Fallback | Rule-based templates | Works without GPU |
| Video | Jitsi Meet API | Open source video conferencing |
| Hosting | Vercel + Render | Both have generous free tiers |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- (Optional) Ollama for local AI

### Setup
```bash
git clone https://github.com/yourname/skillswap-ai
cd skillswap-ai
chmod +x setup.sh start.sh
./setup.sh
```

### Run
```bash
./start.sh
```

- **Frontend**: http://localhost:3000
- **API**: http://localhost:8000
- **API Docs** (Swagger): http://localhost:8000/docs

### Demo Accounts
| Email | Password | Role |
|-------|----------|------|
| demo@example.com | password123 | New learner (5 credits) |
| sarah@example.com | password123 | Expert teacher (Python/React) |
| mike@example.com | password123 | UI/UX designer |
| alex@example.com | password123 | Data scientist |

---

## 🤖 AI Features

### 1. Curriculum Generation
Input your skill, current level, and target level → Llama 3.2 generates a structured multi-week learning plan:
```json
{
  "overview": "...",
  "weeks": [
    { "week": 1, "theme": "Foundations", "topics": [...], "projects": [...] }
  ],
  "milestones": [...],
  "resources": [...]
}
```

### 2. AI Teacher Matching
Multi-factor scoring algorithm:
- **Teacher Rating** (30 pts max)
- **Experience** (sessions taught, 30 pts)
- **Skill Match** (40 pts + 10 bonus for expert)
- Smart ranking with explanations

---

## 💰 Business Model

### Revenue Streams

| Stream | Description | Price |
|--------|-------------|-------|
| Freemium | Free base plan, 5 starter credits | Free |
    - Credit Packs | Buy additional credits | $5 / credit 
    - SkillSwap Pro | Priority matching, analytics, unlimited AI | $9.99/mo 
| Enterprise | Companies buy credit pools for teams | $499/mo |
| Certification | Verified skill badge after passing AI assessment | $29/badge |
| Marketplace Fee | 10% commission on paid premium sessions | % revenue |

### Unit Economics (per 1,000 active users)
- 30% convert to Pro → **$2,997/month**
- 15% buy credit packs → **~$1,125/month**
- 10 enterprise clients → **$4,990/month**
- **Total MRR: ~$9,100** at 1K users

### Why It Works
- **Network effects**: More users = better matches = more value
- **Low COGS**: AI runs locally or cheaply, no per-session costs
- **Viral loop**: Every session creates potential referrals
- **B2B moat**: Enterprise contracts are sticky

---

## 📈 Scalability Plan

### Today (MVP) — 100 users
- Monolithic FastAPI
- SQLite database
- Single server

### Stage 2 — 10,000 users
- PostgreSQL (Neon/Supabase free tier → paid)
- Redis caching layer
- Horizontal FastAPI scaling
- CDN for static assets

### Stage 3 — 100,000+ users
- Microservices (Auth, Skills, Sessions, AI separated)
- Celery + Redis for async AI generation jobs
- Read replicas for database
- Containerized with Docker + Kubernetes
- Distributed Ollama cluster OR switch to vLLM

---

## 📁 Project Structure

```
skillswap-ai/
├── backend/
│   ├── main.py          # FastAPI app + all routes
│   ├── models.py        # SQLAlchemy ORM models
│   ├── schemas.py       # Pydantic request/response schemas
│   ├── auth.py          # JWT authentication
│   ├── ai_service.py    # Ollama integration + matching
│   ├── database.py      # DB config + session
│   ├── seed_db.py       # Sample data seeder
│   └── requirements.txt
│
├── frontend/
│   └── src/
│       ├── App.jsx          # Root + routing
│       ├── components/
│       │   └── Navbar.jsx
│       └── pages/
│           ├── Login.jsx
│           ├── Register.jsx
│           ├── Dashboard.jsx
│           ├── Marketplace.jsx
│           ├── MyCourses.jsx
│           ├── Sessions.jsx
│           └── Profile.jsx
│
├── setup.sh         # One-click setup
├── start.sh         # Start both servers
└── README.md
```

---

## 🎥 Video Demo Script (5 minutes)

1. **[0:00–0:30] The Problem** — Show the $500 course price, 90% MOOC dropout stat
2. **[0:30–1:00] Architecture** — Walk the diagram above, explain stack choices
3. **[1:00–2:00] Demo: Marketplace** — Browse skills, use AI Match feature
4. **[2:00–3:00] Demo: AI Curriculum** — Generate a Python learning path live
5. **[3:00–4:00] Demo: Book & Complete Session** — Full booking + credit transfer flow
6. **[4:00–4:30] Business Model** — Revenue table, unit economics
7. **[4:30–5:00] Scalability** — SQLite → Postgres → Microservices roadmap

---

## 🧠 Why We'll Win

- ✅ **Real, working AI** (Ollama local LLM — not a mock)
- ✅ **Complete full stack** (not just a prototype)
- ✅ **Working credit economy** (database transactions)
- ✅ **Clear business model** with concrete revenue projections
- ✅ **Handles scale** (architecture designed to grow)
- ✅ **Clean code** (typed, documented, separated concerns)
