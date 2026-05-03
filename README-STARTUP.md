# How to Run SkillSwap AI

## Step 1 — Open TWO terminal windows

---

### Terminal 1 — Start the Backend
```bash
cd skillswap-ai/backend
source venv/bin/activate
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Wait until you see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

---

### Terminal 2 — Start the Frontend
```bash
cd skillswap-ai/frontend
npm run dev
```

Wait until you see:
```
  ➜  Local:   http://localhost:3000/
```

---

## Step 2 — Open the app
Go to **http://localhost:3000**

## Step 3 — Log in
| Email | Password |
|-------|----------|
| demo@example.com | password123 |
| sarah@example.com | password123 |

---

## Troubleshooting

**Backend won't start?**
Run this to check for errors:
```bash
cd skillswap-ai/backend
source venv/bin/activate
python main.py
```

**Login still fails?**
Visit http://127.0.0.1:8000/docs — if this loads, the backend is fine.
If it doesn't load, the backend crashed — check Terminal 1 for the error.
