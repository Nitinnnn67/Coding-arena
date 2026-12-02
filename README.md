# CodeArena — Unified AI-Assisted Coding Practice, Competition and Secure Assessment Platform

CodeArena is a multi-organisation platform for coding practice, programming competitions, secure examinations and technical recruitment, featuring automated code execution (Judge0 + isolated SQL sandbox), configurable behavioural monitoring, structural code similarity analysis (Tree-sitter AST + Winnowing), and intelligent performance analytics.

## Repository Structure

```text
Coding-arena/
├── plan/                     # Master architecture, schema, security & build specs
├── frontend/                 # React + Vite + TypeScript + Tailwind CSS + Monaco Editor
├── backend/                  # Node.js + Express + TypeScript + Prisma + BullMQ + Socket.IO
├── intelligence-service/     # Python FastAPI (Tree-sitter similarity, SQL sandbox, Gemini AI)
├── docs/                     # Diagrams & MCA research evaluation notes
└── docker-compose.yml        # PostgreSQL, Redis & optional Judge0 CE
```

## Quick Start

### 1. Start PostgreSQL & Redis (Docker)
```bash
cp .env.example .env
docker compose up -d
```
*(Optional: To also run Judge0 CE in Docker: `docker compose --profile judge0 up -d`)*

### 2. Backend Setup
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Intelligence Service Setup (Python FastAPI)
```bash
cd intelligence-service
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
