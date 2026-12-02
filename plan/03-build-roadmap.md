# CodeArena — Sequential Development Roadmap (Priority Order)

**Core Engineering Rule:** *Do not start all modules simultaneously. Build a reliable coding engine first—every advanced feature depends on it.*

---

## Priority 1: Monorepo, Database & Authentication
- Finalize `frontend/` (React + TS + Tailwind + Monaco + Obsidian Glass UI), `backend/` (Express + TS + Prisma + Socket.IO + BullMQ), `intelligence-service/` (FastAPI), and `docker-compose.yml`.
- PostgreSQL migrations (`npx prisma migrate dev`) + Redis connection.
- Multi-organisation RBAC (`STUDENT`, `FACULTY`, `RECRUITER`, `ADMIN`), registration, login, JWT access & refresh tokens, and role-based dashboards.

## Priority 2: Problem Bank & Reliable Code Execution Engine
- Faculty/Admin problem CRUD: Markdown problem statement, difficulty, DSA topics, starter code per language, public & hidden test cases.
- **Judge0 Infrastructure Early Check:** Deploy & test Judge0 CE on a dedicated Linux VPS early (do not rely on ordinary Windows Docker or unverified free PaaS hosts).
- BullMQ queue + Judge0 CE execution worker for **Java, Python, C, and C++**, pushing live verdicts (`Accepted`, `WA`, `TLE`, `RE`, `CE`) via Socket.IO.
- **Separate SQL Execution Service:** Build an isolated **SQLite / PostgreSQL** schema sandbox for SQL problems (separate from stdin/stdout runner).

## Priority 3: Student Practice & Leaderboards
- Practice problem directory (topic, difficulty, solved status filters), Daily Coding Challenge, coding streaks & achievements.
- Submission history with saved code & test-case feedback.
- Global and college leaderboards backed by Redis sorted sets.

## Priority 4: Secure Examination System
- Faculty exam builder: marks, time limits, question randomization, class assignment, and configurable `tab_switch_policy` (`WARN_AND_LOG` default; `STRIKE_LIMIT` or `AUTO_SUBMIT_IMMEDIATE` opt-in).
- Server-enforced deadline, Redis single-session lock, 10–15s draft autosave.
- Behavioural monitoring: tab-switch / fullscreen / blur warnings & recording, clipboard restrictions where supported, and burst-input detection.
- Faculty Violation Report Dashboard & result export.

## Priority 5: Code Similarity Engine (`intelligence-service`)
- Python FastAPI + `tree-sitter` parser across Python, Java, C, and C++.
- Starter-code boilerplate subtraction + **Winnowing token similarity** + **AST structural similarity**.
- Post-exam batch scan + Faculty side-by-side diff viewer with submission timestamps.

## Priority 6: Coding Competitions
- College & intercollege contests (start/end time, individual & team mode).
- Live Socket.IO contest leaderboard, contest history, and certificates.

## Priority 7: Company Recruitment Platform
- Recruiter registration & dashboard, company-specific timed coding rounds.
- Invite-only candidate links, automatic evaluation, candidate comparison, shortlisting & downloadable reports.

## Priority 8: AI & Research Evaluation
- Deterministic topic mastery & weak-topic detection + adaptive difficulty recommendations.
- Gemini AI Question Generator (verified by running generated tests against reference solution before faculty approval) + post-exam AI Code Explanation (locked during exams).
- **Research Validation:** Build a **labelled test dataset** (original solutions + multi-level obfuscated clones + independent solutions) and measure **Precision, Recall, F1-score, and False Positive Rate** against baseline matching, plus randomization & faculty time-saved evaluation.
