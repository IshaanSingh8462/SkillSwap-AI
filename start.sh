#!/bin/bash
# SkillSwap AI - Start Script

GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo ""
echo "================================================"
echo -e "  ${GREEN}SkillSwap AI${NC} - Starting..."
echo "================================================"
echo ""

cleanup() {
    echo ""
    echo "Shutting down..."
    [ -n "$BACKEND_PID" ] && kill "$BACKEND_PID" 2>/dev/null
    [ -n "$FRONTEND_PID" ] && kill "$FRONTEND_PID" 2>/dev/null
    exit 0
}
trap cleanup SIGINT SIGTERM

# ── Backend ──────────────────────────────────────────
echo -e "${BLUE}[1/2] Starting FastAPI backend on http://localhost:8000${NC}"

cd "$SCRIPT_DIR/backend"
source venv/bin/activate

# Kill anything already using port 8000
lsof -ti:8000 | xargs kill -9 2>/dev/null || true

python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000 &
BACKEND_PID=$!

# Wait until backend is actually accepting connections
echo -n "      Waiting for backend"
for i in {1..20}; do
    if curl -s http://127.0.0.1:8000/ > /dev/null 2>&1; then
        echo -e " ${GREEN}ready!${NC}"
        break
    fi
    echo -n "."
    sleep 1
done

deactivate

# ── Frontend ─────────────────────────────────────────
echo -e "${BLUE}[2/2] Starting React frontend on http://localhost:3000${NC}"

cd "$SCRIPT_DIR/frontend"

# Kill anything already using port 3000
lsof -ti:3000 | xargs kill -9 2>/dev/null || true

npm run dev &
FRONTEND_PID=$!

sleep 2

# ── Ready ─────────────────────────────────────────────
echo ""
echo "================================================"
echo -e "  ${GREEN}App is running!${NC}"
echo "================================================"
echo ""
echo "  Frontend:  http://localhost:3000"
echo "  API Docs:  http://localhost:8000/docs"
echo ""
echo "  Demo login: demo@example.com / password123"
echo ""
echo "  Press Ctrl+C to stop both servers"
echo ""

wait
