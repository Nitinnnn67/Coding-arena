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

### Option 1: Full Stack with Docker (One Command)
Make sure **Docker Desktop** is running, then:
```bash
cp .env.example .env
docker compose up -d --build
```
This automatically starts **PostgreSQL (`5432`)**, **Redis (`6379`)**, **Python SQL Sandbox (`8000`)**, **Backend (`5000`, auto-pushes schema & seeds demo data)**, and **Frontend (`http://localhost:5173`)**.
*(Optional Judge0 CE profile: `docker compose --profile judge0 up -d --build`)*

### Option 2: Local Dev Mode (Postgres + Redis in Docker, Node/Python locally)
```bash
cp .env.example .env
docker compose up -d postgres redis
```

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
