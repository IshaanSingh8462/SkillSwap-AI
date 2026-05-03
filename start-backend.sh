#!/bin/bash
# Terminal 1 - Run this first
cd "$(dirname "${BASH_SOURCE[0]}")/backend"
source venv/bin/activate
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
