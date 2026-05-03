#!/bin/bash
# Terminal 2 - Run this after backend is ready
cd "$(dirname "${BASH_SOURCE[0]}")/frontend"
npm run dev
