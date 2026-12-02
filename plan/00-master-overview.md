# CodeArena — Master Project Plan

**Target Repository:** `https://github.com/Nitinnnn67/Coding-arena`  
**Final Project Title:** **CodeArena** — *Unified AI-Assisted Coding Practice, Competition and Secure Assessment Platform*  
**Identity:** A multi-organisation platform for coding practice, programming competitions, secure examinations and technical recruitment, featuring automated code execution, behavioural monitoring, structural code similarity analysis and intelligent performance analytics.  
**Research Focus:** *An Intelligent Secure Coding Assessment Framework Using Behavioural Monitoring and Structural Code Similarity Analysis*

---

## 1. Final Recommended Architecture

```text
React + TypeScript + Tailwind + Monaco Editor
        │  HTTPS (REST) + WebSockets (Socket.IO)
        ▼
Node.js + Express + Socket.IO (TypeScript API Gateway)
   ├── PostgreSQL (Application Database via Prisma ORM)
   ├── Redis + BullMQ (Queue & Single-Session Management)
   ├── Judge0 CE (Java, Python, C, C++ — validated early on Linux VPS)
   ├── SQL Sandbox Service (Isolated SQLite / PostgreSQL engine — separate from stdin/stdout)
   └── Python FastAPI Intelligence Service
          ├── Tree-sitter + Winnowing (Structural Code Similarity)
          ├── AI & Analytics (Gemini API + Topic Mastery)
          └── Research Evaluation (Labelled Benchmark: Precision, Recall, F1, FPR)
```

---

## 2. Monorepo Folder Structure (`Coding-arena/`)

```text
Coding-arena/
├── plan/                     # Master blueprint, DB schema, security policy & build order
├── frontend/                 # React + TypeScript + Tailwind + Monaco Editor
├── backend/                  # Node.js + Express + TypeScript + Prisma + BullMQ + Socket.IO
├── intelligence-service/     # Python FastAPI (Tree-sitter, Winnowing, AI, Analytics)
├── docs/                     # Architecture diagrams, ER diagram, labelled research dataset
├── docker-compose.yml        # PostgreSQL, Redis, optional Judge0 CE
├── .env.example
├── .gitignore
└── README.md
```

---

## 3. Core Technical Decisions & Safeguards

1. **Reliable Coding Engine First:** Every advanced feature (practice, exams, contests, recruitment, AI) depends on a reliable execution pipeline (`BullMQ` + `Judge0` for Java/Python/C/C++).
2. **Judge0 Linux VPS Validation:** Test Judge0 CE early on a dedicated Linux VPS rather than assuming compatibility across free PaaS providers or ordinary Windows Docker setups.
3. **Separate SQL Execution Sandbox:** SQL questions cannot share the stdin/stdout runner used by Java/Python; SQL runs in its own isolated SQLite/PostgreSQL schema sandbox.
4. **Configurable Tab-Switch Policy (Anti-False-Positive):** Default exam policy issues a **warning on the first violation**, records subsequent violations, and **auto-submits only when faculty explicitly enables** strict/strike-limit auto-submit—preventing accidental browser interrupts or OS notifications from unfairly ending tests.
5. **Realistic Clipboard & Paste Monitoring:** Browsers cannot reliably distinguish every external clipboard paste from internal editor activity. CodeArena combines event monitoring, clipboard restrictions where supported, and suspicious burst-input detection as evidence signals without claiming perfect detection.
6. **Multi-Tenant Schema (`org_id`) & TypeScript:** Built from Day 1 for colleges and recruitment organisations.
7. **Rigorous Research Validation:** Evaluate code similarity on a **labelled test dataset** reporting **Precision, Recall, F1-score, and False Positive Rate**—not raw similarity percentages alone.
8. **UI Design System:** Deep obsidian-black (`#050507`) primary background with subtle warm amber/copper ambient glow + hex mesh texture and frosted glassmorphism cards/navbars.
