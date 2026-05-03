#!/bin/bash
# SkillSwap AI - Setup Script
set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

print_step() { echo -e "${BLUE}[STEP]${NC} $1"; }
print_ok()   { echo -e "${GREEN}[ OK ]${NC} $1"; }
print_warn() { echo -e "${YELLOW}[INFO]${NC} $1"; }
print_err()  { echo -e "${RED}[ERR ]${NC} $1"; }

echo ""
echo "========================================"
echo "   SkillSwap AI — Setup"
echo "========================================"
echo ""

# ── Python check ─────────────────────────────
if ! command -v python3 &>/dev/null; then
    print_err "Python 3 not found. Install from https://python.org"
    exit 1
fi
PY_VER=$(python3 -c "import sys; print(f'{sys.version_info.major}.{sys.version_info.minor}')")
print_ok "Python $PY_VER detected"

# ── Backend ──────────────────────────────────
print_step "Setting up backend..."
cd backend

python3 -m venv venv
source venv/bin/activate

print_step "Upgrading pip..."
pip install --upgrade pip --quiet

print_step "Installing backend dependencies (this takes ~1 min)..."
pip install --prefer-binary -r requirements.txt --quiet 2>&1 || {
    print_warn "Retrying with source compilation allowed..."
    pip install -r requirements.txt
}

print_ok "Backend dependencies installed"

print_step "Seeding database..."
python seed_db.py
print_ok "Database seeded"

deactivate
cd ..

# ── Node check ───────────────────────────────
if ! command -v node &>/dev/null; then
    print_err "Node.js not found. Install from https://nodejs.org"
    exit 1
fi
NODE_VER=$(node --version)
print_ok "Node $NODE_VER detected"

# ── Frontend ─────────────────────────────────
print_step "Setting up frontend..."
cd frontend
npm install --silent
print_ok "Frontend dependencies installed"
cd ..

# ── Done ─────────────────────────────────────
echo ""
echo "========================================"
echo -e "${GREEN}  Setup complete! 🎉${NC}"
echo "========================================"
echo ""
echo "  Run the app:   ./start.sh"
echo ""
echo "  Demo accounts (password: password123)"
echo "  ├── demo@example.com    (new user, 5 credits)"
echo "  ├── sarah@example.com   (Python/React teacher)"
echo "  ├── mike@example.com    (UI/UX designer)"
echo "  └── alex@example.com    (Data scientist)"
echo ""
