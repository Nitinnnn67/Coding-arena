# CodeArena: Unified Coding Practice, Competition, and Secure Proctored Assessment Platform

> **Note on Placeholders:** Replace bracketed fields such as `[Your Full Name]`, `[Roll Number]`, `[College / University Name]`, `[Project Guide Name]`, and screenshot placeholders (`[Insert Screenshot ...]`) before final printing or PDF export.

---

## Table of Contents

1. Certificate
2. Acknowledgement
3. Abstract
4. Chapter 1: Introduction
   - 1.1 Background
   - 1.2 Problem Statement
   - 1.3 Motivation
   - 1.4 Objectives
   - 1.5 Scope
   - 1.6 Selected Technical and Application Domain
5. Chapter 2: Literature Survey / Existing Systems
   - 2.1 Related Work
   - 2.2 Comparison with Existing Solutions
   - 2.3 Gaps Identified
   - 2.4 What Is Original in Our Approach
6. Chapter 3: System Analysis & Design
   - 3.1 Requirements (Functional and Non-Functional)
   - 3.2 Architecture
   - 3.3 Workflow / Data Flow Diagrams
   - 3.4 Technology Stack with Justification
7. Chapter 4: Project Plan
   - 4.1 Milestones and Timeline (Planned vs. Actual)
   - 4.2 Team Roles and Individual Responsibilities
   - 4.3 Risks
8. Chapter 5: Implementation
   - 5.1 Modules Built
   - 5.2 Key Code or Algorithms
   - 5.3 Tools Used
   - 5.4 Screenshots (Capture Guide)
   - 5.5 Challenges Faced
9. Chapter 6: Testing & Results
   - 6.1 Test Cases
   - 6.2 Test Results
   - 6.3 Debugging
   - 6.4 Validation
   - 6.5 Performance and Analysis Results
10. Chapter 7: Conclusion & Future Scope
    - 7.1 Summary of Outcomes Against Objectives
    - 7.2 Limitations
    - 7.3 Future Work
11. References

---

## 1. Certificate

**BONAFIDE CERTIFICATE**

This is to certify that the project report entitled **"CodeArena — Unified Coding Practice, Competition, and Secure Proctored Assessment Platform"** submitted by **[Your Full Name]** (Roll No.: **[Roll Number]**) in partial fulfillment of the requirements for the award of the degree of **Master of Computer Applications (MCA)** / **[Degree Name]** at **[College / University Name]** is an authentic record of the work carried out under my supervision and guidance during the academic year **2025–2026**.

| | |
| :--- | :--- |
| **Project Guide** | **Head of Department** |
| Name: [Guide Name] | Name: [HOD Name] |
| Designation: [Designation] | Department of Computer Applications |
| Signature: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | Signature: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

**External Examiner Signature:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
**Date:** [Submission Date]  
**Place:** [City]

---

## 2. Acknowledgement

I express my sincere gratitude to **[Project Guide Name]**, **[Designation]**, Department of Computer Applications, **[College / University Name]**, for their continuous guidance, technical feedback, and encouragement throughout the design and implementation of **CodeArena**.

I am also grateful to **[HOD Name]**, Head of the Department, and the faculty members of the Computer Applications department for providing the academic environment and computing infrastructure required to complete this project. Finally, I thank my peers and family for their support during testing, debugging, and documentation.

**[Your Full Name]**  
Roll No.: **[Roll Number]**

---

## 3. Abstract

Educational institutions and technical training centers commonly rely on fragmented tools for everyday coding practice, intercollege programming contests, and proctored semester lab examinations. General-purpose practice platforms lack strict exam isolation and academic proctoring controls, while conventional examination portals lack automated multi-language grading, SQL sandboxing, and post-exam code plagiarism analysis.

**CodeArena** addresses this gap as a unified, multi-organization web platform designed for Colleges and Companies across four user roles (`STUDENT`, `FACULTY`, `RECRUITER`, and `ADMIN`). The system comprises three decoupled services: (1) a **React + TypeScript + Monaco Editor** frontend single-page application, (2) a **Node.js + Express + Prisma + PostgreSQL + Redis + BullMQ + Socket.IO** backend API gateway and assessment engine, and (3) a **Python FastAPI** intelligence microservice providing an isolated in-memory **SQLite SQL Sandbox** and a **Tree-sitter AST + Winnowing** structural code similarity detector.

The platform ships with **36 curated DSA and SQL problems** spanning Arrays, Strings, Linked Lists, Trees, Graphs, Sorting, Searching, Dynamic Programming, Stack, and SQL, alongside role-based problem authoring, real-time Socket.IO contest leaderboards (supporting individual and team modes), server-authoritative exam timers with configurable behavioral proctoring policies (`WARN_AND_LOG`, `STRIKE_LIMIT`, `AUTO_SUBMIT_IMMEDIATE`), and a faculty review dashboard for plagiarism inspection and CSV score export.

---

## 4. Chapter 1: Introduction

### 1.1 Background

Practical programming education requires continuous hands-on problem solving, timed competitive coding, and fair laboratory assessments. Over the past decade, online coding platforms have transformed computer science training by replacing manual paper-and-pen syntax checks with automated input/output evaluation against hidden test cases.

However, most colleges still run practice, competitions, and graded lab exams on disconnected systems. Students practice Data Structures and Algorithms (DSA) on public websites, submit SQL queries through manual lab sheets, participate in contests via third-party portals, and take semester coding exams on local desktops monitored manually by invigilators. Managing separate accounts, grading spreadsheets, and anti-cheating checks across these workflows creates high administrative overhead and inconsistent evaluation standards.

### 1.2 Problem Statement

Existing educational coding workflows suffer from four core operational problems:

1. **Tool Fragmentation:** Practice banks, SQL labs, contests, and secure examinations exist on separate platforms with incompatible grading workflows.
2. **Lack of Exam-Only Problem Isolation:** When faculty reuse public practice questions in exams, students can memorize or look up prior submissions. Private exam questions must remain hidden from the public problem bank.
3. **Weak Client-Only Proctoring & Unverified Timers:** Basic web quizzes rely on client-side countdowns that can be manipulated and lack single-session locking, paste restrictions, or violation logging.
4. **Undetected Code Copying Across Submissions:** Manual inspection of dozens or hundreds of student submissions fails to catch renamed variables, altered comments, or slightly reordered statements.

### 1.3 Motivation

The motivation behind CodeArena is to build a single, self-hostable and cloud-deployable platform tailored for college coding ecosystems and technical evaluations. By integrating an interactive Monaco IDE, multi-language execution (Python, C, C++, Java, and SQL), real-time Socket.IO contest ranking, strict server-enforced exam proctoring, and automated AST + Winnowing similarity detection into one coherent architecture, both students and faculty gain an industry-grade workflow without switching tools.

### 1.4 Objectives

- **O1 — Multi-Organization Role-Based Platform:** Support College and Company organizations with JWT-authenticated `STUDENT`, `FACULTY`, `RECRUITER`, and `ADMIN` roles.
- **O2 — Comprehensive DSA & SQL Practice Bank:** Provide a curated problem bank covering core DSA topics and SQL queries with difficulty tags, topic filters, search, daily challenges, and progress tracking.
- **O3 — Automated Multi-Language & SQL Grading:** Execute Python, C, C++, Java, and SQL code safely against weighted sample and hidden test cases with deterministic verdicts (`ACCEPTED`, `WA`, `TLE`, `RE`, `CE`).
- **O4 — Secure Proctored Exam Engine:** Enforce single active exam sessions, deterministic question shuffling, server-authoritative deadlines, auto-submission on expiry/violations, and configurable security policies.
- **O5 — Real-Time Contests:** Enable individual and team-based intercollege contests with live Socket.IO leaderboard updates.
- **O6 — Post-Exam Similarity Analysis:** Detect structurally similar code pairs using Tree-sitter AST parsing, token normalization, Winnowing fingerprinting, and starter-code subtraction.

### 1.5 Scope

**Included in Current Implementation:**
- Full authentication lifecycle (`register`, `login`, `refresh`, `me`, `profile update`) using `bcryptjs` password hashing and short-lived access + refresh JWTs.
- Problem Bank CRUD with Markdown statements, starter templates (`PYTHON`, `CPP`, `JAVA`, `C`, `SQL`), and hidden/sample test case weights.
- Asynchronous/queued code evaluation via BullMQ + Redis (with seamless synchronous fallback when Redis is inactive) supporting Local Sandbox runner and optional Judge0 CE runner.
- Isolated in-memory SQL execution via Python FastAPI `/sql/execute`.
- Proctored Assessments (`EXAM`) and Live Contests (`CONTEST`) with CSV report export.
- Faculty Similarity Scan and Review workflow (`FLAGGED`, `CONFIRMED`, `DISMISSED`).

**Outside Current Scope (Planned Enhancements):**
- Email OTP verification and Admin approval queue for Faculty/Recruiter onboarding.
- Dedicated Company Recruitment Drives module (`RECRUITMENT` workflow).
- Generative AI (Gemini) code explanation and complexity coaching UI.

### 1.6 Selected Technical and Application Domain

- **Application Domain:** EdTech, Academic Online Assessment Systems, Competitive Programming, and Technical Screening.
- **Technical Domain:** Full-Stack Web Engineering (React + Node.js/Express + PostgreSQL + Redis) combined with Microservice Code Execution Sandboxing and Static Program Analysis (Python FastAPI + Tree-sitter AST).

---

## 5. Chapter 2: Literature Survey / Existing Systems

### 2.1 Related Work

- **Public Practice Platforms (LeetCode, GeeksforGeeks Practice, HackerEarth Practice):** Focus heavily on curated algorithm banks, runtime percentiles, and community solutions. However, they do not allow individual college faculty to host private, organization-scoped semester lab exams with custom anti-cheat rules.
- **Competitive Contest Judges (Codeforces, CodeChef):** Excel at ICPC-style timed contests, rating calculations, and high-throughput judging, but lack built-in academic proctoring (tab-switch / fullscreen / burst-paste enforcement) and database SQL sandbox grading for university coursework.
- **Standalone Plagiarism Checkers (MOSS — Measure of Software Similarity, JPlag):** Stanford's MOSS pioneered the **Winnowing** local fingerprinting algorithm for document and source code similarity detection (Schleimer et al., 2003). However, faculty must manually export zip archives of student submissions and run external CLI scripts outside their exam platform.
- **Enterprise Proctoring Suites (HackerRank for Work, Mercer Mettl):** Combine assessments and proctoring but are closed-source commercial SaaS products unsuitable for offline/on-campus college hosting or academic customization.

### 2.2 Comparison with Existing Solutions

| Feature | LeetCode | Codeforces | MOSS / JPlag | **CodeArena (Proposed)** |
| :--- | :---: | :---: | :---: | :---: |
| DSA Practice & Topic Filters | Yes | Partial | No | **Yes (36+ Problems)** |
| Built-in SQL Query Sandbox | Paid Only | No | No | **Yes (Isolated In-Memory SQLite)** |
| Private Exam-Only Questions | No | Limited | No | **Yes (`isPublic: false` isolation)** |
| Server-Enforced Proctoring & Policies | No | No | No | **Yes (`WARN_AND_LOG`, `STRIKE_LIMIT`, `AUTO_SUBMIT_IMMEDIATE`)** |
| Real-Time Team Contests | No | ICPC Only | No | **Yes (Socket.IO + Team Mode)** |
| Built-in AST + Winnowing Plagiarism UI | No | No | External Tool | **Yes (Integrated FastAPI + Review UI)** |
| Self-Hostable Docker Deployment | No | No | Partial | **Yes (Docker Compose + Render)** |

### 2.3 Gaps Identified

1. **Disconnected Proctoring & Grading:** Traditional LMS quizzes do not execute compiled code, while coding judges do not log browser security telemetry (`TAB_SWITCH`, `FULLSCREEN_EXIT`, `EXTERNAL_PASTE`, `BURST_INPUT`, `DEVTOOLS_ATTEMPT`).
2. **Boilerplate False Positives in Naive Plagiarism Checks:** When an exam provides starter I/O code, simple text diffs falsely inflate similarity scores across students unless starter templates are subtracted.
3. **Lack of Integrated SQL Lab Evaluation:** University DBMS/SQL exams often require setting up separate database users, risking schema mutation across students.

### 2.4 What Is Original in Our Approach

1. **Unified Exam-Isolation + Proctoring Pipeline:** Assessments link `AssessmentProblem` records to problems that can be marked `isPublic: false`, keeping them completely invisible in public `/api/problems` listings while exposing them inside authenticated exam attempts.
2. **Dual-Signal Code Similarity (`0.45 * Token + 0.55 * AST`) with Starter Subtraction:** Our Python intelligence service parses Python, C, C++, and Java source code into **Tree-sitter** Concrete/Abstract Syntax Trees, strips comments, normalizes identifiers/literals (`ID`, `NUM`, `STR`), applies **Winnowing** (`k=5, window=4`) with `blake2b` hashing on tokens plus **4-gram hashing** on AST node types, and subtracts the problem's starter code fingerprints before computing Jaccard similarity.
3. **Ephemeral In-Memory SQLite Sandbox per Test Case:** Each SQL submission executes inside a fresh `sqlite3.connect(":memory:")` instance seeded with table schemas and per-test-case mutation statements, eliminating cross-student interference.

---

## 6. Chapter 3: System Analysis & Design

### 3.1 Requirements (Functional and Non-Functional)

#### Functional Requirements
1. **Authentication & Profile Management:** User registration, login, JWT access/refresh token rotation, organization association (College/Company), and profile editing (bio, branch, semester, GitHub URL, password change).
2. **Problem Bank & Authoring:** Browse problems by search text, difficulty (`EASY`, `MEDIUM`, `HARD`), and DSA/SQL topics; track solved status and daily challenge; allow `FACULTY`/`RECRUITER`/`ADMIN` to create/update/delete problems and attach weighted sample/hidden test cases.
3. **Code & SQL Execution:** Support custom/sample `Run` and full `Submit` across `PYTHON`, `CPP`, `JAVA`, `C`, and `SQL`; store submissions, runtime, memory, passed test count, percentage score, and verdict.
4. **Proctored Assessments (`EXAM`):** Create timed exams with randomized question order, tab-switch policy, max strike threshold, and paste blocking; lock single active session (`activeSessionToken`); save code drafts automatically; log security events; auto-submit on deadline or strike overflow; generate faculty reports and CSV exports.
5. **Contests & Leaderboards:** Create individual or team contests (`isIntercollege`, `teamMode`, `maxTeamSize`), rank participants dynamically, and push live leaderboard updates via Socket.IO.
6. **Code Similarity Analysis:** Trigger batch similarity scans per assessment/problem and allow faculty to update report status (`FLAGGED`, `CONFIRMED`, `DISMISSED`).

#### Non-Functional Requirements
- **Security:** Password hashing with `bcryptjs` (salt rounds = 10); Helmet HTTP headers; strict CORS origin allowlist; API rate limiting (`120 req/min` under `/api/`); isolated `PATH`-only child environment variables during code execution; `262,144` bytes (256 KB) stdout/stderr cap; execution timeouts (`10s` compile, problem `timeLimitMs` execution).
- **Reliability:** Idempotent seed script (`seed.ts`), BullMQ queue with Redis fallback to direct execution if Redis is unavailable, and dual session locking (Redis TTL + PostgreSQL `activeSessionToken`).
- **Scalability & Maintainability:** Modular Express route/controller/service/schema separation, Prisma type-safe ORM migrations, and containerized 3-service deployment.

### 3.2 Architecture

CodeArena uses a **Three-Tier Service-Oriented Architecture**:

```text
+-------------------------------------------------------------------+
|                        Client Browser                             |
|   React + TypeScript + Tailwind CSS + Monaco Editor + Socket.IO   |
+---------------------------------+---------------------------------+
                                  | HTTPS / REST & WebSocket (WSS)
                                  v
+-------------------------------------------------------------------+
|                  Node.js / Express Backend (:5000)                |
|  - Auth & RBAC Middleware     - Assessment & Proctoring Engine    |
|  - Problem & Contest Modules  - BullMQ Producer / Worker          |
|  - Local Runner (Py/C/C++/Java) or Judge0 CE Adapter              |
+--------+------------------------+-------------------------+-------+
         | Prisma ORM             | ioredis                 | HTTP JSON
         v                        v                         v
+-------------------+   +-------------------+   +-------------------------+
| PostgreSQL (:5432)|   |   Redis (:6379)   |   | Python FastAPI (:8000)  |
| Users, Orgs,      |   | BullMQ Job Queue  |   | - /sql/execute Sandbox  |
| Problems, Attempts|   | Exam Session Lock |   | - /similarity/scan &    |
| Submissions, Logs |   |                   |   |   /similarity/compare   |
+-------------------+   +-------------------+   +-------------------------+
```

### 3.3 Workflow / Data Flow Diagrams

#### Level-0 DFD (Context Diagram)

```text
[Student] --(Code, SQL, Exam Telemetry)--> [ CodeArena System ] --(Verdicts, Scores, Live Ranks)--> [Student]
[Faculty] --(Problems, Exams, Review)----> [ CodeArena System ] --(Reports, CSV, Similarity)------> [Faculty]
```

#### Exam Attempt & Submission Data Flow

```mermaid
flowchart TD
    A[Student Starts Exam] --> B[POST /assessments/:id/start]
    B --> C[Generate activeSessionToken & Server Deadline]
    C --> D[Load Shuffled Questions & Saved Drafts]
    D --> E{User Action}
    E -->|Code Change| F[PUT /attempts/:attemptId/draft]
    E -->|Focus/Fullscreen Loss| G[POST /attempts/:attemptId/security-event]
    G --> H{Policy & Strikes Check}
    H -->|Exceeds maxStrikes or IMMEDIATE| I[Force AUTO_SUBMITTED_VIOLATION]
    H -->|Within Limit| J[Log SecurityEvent & Warn]
    E -->|Run / Submit Code| K[POST /submissions]
    K --> L[BullMQ Queue / Runner]
    L -->|SQL| M[FastAPI /sql/execute]
    L -->|Py/C/C++/Java| N[Local Sandbox / Judge0]
    M --> O[Compute Weighted Score & Recalculate Attempt Total]
    N --> O
```

#### Core Entity-Relationship Summary (`schema.prisma`)
- `Organization (1) <---> (N) User / Problem / Assessment`
- `Problem (1) <---> (N) TestCase`
- `Assessment (M) <---> (N) Problem` (via `AssessmentProblem` with `maxMarks`, `orderIndex`)
- `Assessment (1) <---> (N) AssessmentAttempt` (unique per `[assessmentId, userId]`)
- `AssessmentAttempt (1) <---> (N) Submission` and `(N) SecurityEvent`
- `Assessment (1) <---> (N) SimilarityReport` (referencing `submissionAId` and `submissionBId`)

### 3.4 Technology Stack with Justification

| Layer | Technology | Justification |
| :--- | :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS | Component reusability, compile-time type safety, fast HMR/production bundling, responsive dark glassmorphic UI. |
| **Code Editor** | Monaco Editor (`@monaco-editor/react`) | Same engine as VS Code; provides syntax highlighting, bracket matching, and multi-language developer ergonomics. |
| **Backend API** | Node.js, Express, TypeScript, Zod | High-concurrency async I/O, unified TypeScript ecosystem, strict request payload validation via Zod. |
| **ORM & Database** | Prisma ORM + PostgreSQL 16 | Type-safe queries, declarative schema (`schema.prisma`), relational integrity across submissions, attempts, and logs. |
| **Queue & Real-Time** | Redis 7, BullMQ, Socket.IO | Reliable background job queueing for code runs, fast TTL session locks, and sub-second WebSocket leaderboard updates. |
| **Intelligence Service** | Python 3, FastAPI, Tree-sitter, SQLite3 | Native access to `tree-sitter` language grammars, fast `hashlib.blake2b` fingerprinting, and isolated `:memory:` SQLite execution. |
| **Deployment** | Docker Compose & Render Blueprint | Consistent multi-container local setup (`postgres`, `redis`, `backend`, `intelligence-service`, `frontend`) and automated cloud builds. |

---

## 7. Chapter 4: Project Plan

### 4.1 Milestones and Timeline (Planned vs. Actual)

| Phase | Milestone Description | Planned Timeline | Actual Status |
| :---: | :--- | :--- | :--- |
| **1** | Monorepo scaffold, PostgreSQL/Prisma schema, Docker Compose | Week 1–2 | Completed (`cd87841`) |
| **2** | Auth module (JWT + RBAC + Organizations) & Problem Bank CRUD | Week 3–4 | Completed |
| **3** | Multi-language Code Runner (`local.runner.ts`, `judge0.runner.ts`) & Python SQL Sandbox | Week 5–6 | Completed |
| **4** | Secure Proctored Exam Engine, Security Telemetry, Drafts & Score Recalculation | Week 7–8 | Completed |
| **5** | Intercollege Contests, Team Mode & Socket.IO Live Leaderboards | Week 9 | Completed |
| **6** | Tree-sitter + Winnowing Similarity Microservice & Faculty Review Dashboard | Week 10 | Completed (`310372e`) |
| **7** | Production Cloud Blueprint (`render.yaml`), Security Hardening & 36-Problem Seed Bank | Week 11–12 | Completed (`395e4fa`) |

### 4.2 Team Roles and Individual Responsibilities

*(Adjust names/counts if submitting as a solo project or group project)*

| Member Name | Role | Responsibilities |
| :--- | :--- | :--- |
| **[Your Full Name]** | Full-Stack Architect & Lead Developer | Database schema (`prisma/schema.prisma`), Express REST APIs, Exam security engine, React + Monaco UI, Docker & Render deployment, Problem Bank curation. |
| **[Team Member 2 / Self]** | Intelligence & Testing Lead | FastAPI SQL Sandbox (`sql_sandbox.py`), Tree-sitter + Winnowing similarity engine (`similarity/engine.py`), test case verification & documentation. |

### 4.3 Risks

1. **Untrusted Code Execution Risk:** Running user-submitted C/C++/Python/Java code locally can expose host environment secrets or hang processes. *Mitigation:* Minimal `safeEnv` (`PATH`, `TMP`, `TEMP`, `SYSTEMROOT` only), strict `SIGKILL` timeout, `256 KB` stream caps, temporary directories cleaned in `finally`, and optional Judge0 CE container isolation.
2. **Docker/Cloud Cold Starts & Internal Networking:** Multi-service communication can break on relative hostnames or missing `.env` variables. *Mitigation:* `normalizeUrl` helpers in `env.ts` and `api.ts`, plus automatic root `.env` loading in `seed.ts`.
3. **Redis Unavailability in Lightweight Local Environments:** *Mitigation:* Graceful synchronous fallback in submission queueing and DB fallback for `activeSessionToken`.

---

## 8. Chapter 5: Implementation

### 5.1 Modules Built

#### Backend Modules (`backend/src/modules/`)
1. **Auth (`auth/`):** Registration (`STUDENT`, `FACULTY`, `RECRUITER`), login, refresh token rotation, and profile update (`/api/auth/*`).
2. **Organizations (`organizations/`):** College & Company listing for workspace selection (`/api/organizations`).
3. **Problems (`problems/`):** Public/private problem filtering, slug lookup hiding hidden test cases from students, CRUD & weighted test case attachment (`/api/problems/*`).
4. **Practice (`practice/`):** Deterministic Daily Challenge endpoint and practice stats (`/api/practice/daily`).
5. **Submissions & Runners (`submissions/`):** BullMQ job queue, `local.runner.ts` (`python`, `gcc`, `g++`, `javac`/`java`), `judge0.runner.ts`, `sql.runner.ts`, weighted score calculation (`score = passedWeight / totalWeight * 100`), and Socket.IO submission event emission.
6. **Assessments (`assessments/`):** Exam lifecycle (`startAttempt`, `saveDraft`, `recordSecurityEvent`, `submitAttempt`), server-enforced deadline validation, deterministic per-user problem shuffling, faculty report generation, and CSV download (`/api/assessments/*`).
7. **Contests (`contests/`):** Contest listing, creation, team registration, and real-time leaderboard aggregation (`/api/contests/*`).
8. **Similarity (`similarity/`):** Integration with Python intelligence service to scan exam submissions and persist/review `SimilarityReport` rows (`/api/assessments/:id/similarity/*`).

#### Frontend Pages (`frontend/src/pages/`)
- `LandingPage`, `LoginPage`, `RegisterPage`, `DashboardPage`, `ProfilePage`
- `ProblemsPage` (36+ DSA & SQL problems, topic filter pills, difficulty filter, daily challenge, progress bar), `CreateProblemPage`, `ProblemSolvePage` (Monaco IDE + Markdown problem view + test output panel)
- `AssessmentsPage`, `CreateAssessmentPage`, `ExamRoomPage` (fullscreen proctoring, paste blocker, countdown timer, multi-question switcher), `AssessmentReportPage`, `SimilarityReviewPage`
- `ContestsPage`, `CreateContestPage`, `ContestArenaPage`, `LeaderboardPage`

#### Intelligence Microservice (`intelligence-service/`)
- `main.py`: FastAPI REST server (`/health`, `/sql/execute`, `/similarity/compare`, `/similarity/scan`)
- `sql_sandbox.py`: Isolated in-memory SQLite executor
- `similarity/engine.py`: Tree-sitter AST + Winnowing similarity engine

### 5.2 Key Code or Algorithms

#### Algorithm 1: Dual-Signal Code Similarity (Tree-sitter AST + Winnowing)
Implemented in `intelligence-service/similarity/engine.py`:
1. Parse source code with `tree-sitter` grammar (`PYTHON`, `JAVA`, `C`, `CPP`); fall back to regex tokenizer if unsupported.
2. Walk the CST/AST ignoring comments (`comment`, `line_comment`, `block_comment`); collect named AST node types (`ast_nodes`) and normalize leaf tokens (`identifier` -> `ID`, numbers -> `NUM`, strings -> `STR`).
3. Apply **Winnowing** (`k = 5`, `window = 4`) using 64-bit `blake2b` hashes over normalized tokens (`tok_fp`) and 4-gram hashes over AST node sequences (`ast_fp`).
4. Subtract starter code fingerprints (`tok_fp - s_tok_fp`, `ast_fp - s_ast_fp`) to eliminate template false positives.
5. Compute pairwise Jaccard similarity and weighted score:
   $$\text{combined\_score} = 0.45 \times \text{token\_score} + 0.55 \times \text{ast\_score}$$

```python
def _winnow(tokens: list[str], k: int = 5, window: int = 4) -> set[int]:
    if not tokens:
        return set()
    if len(tokens) < k:
        return {_hash_ngram(tuple(tokens))}
    hashes = [_hash_ngram(tuple(tokens[i : i + k])) for i in range(len(tokens) - k + 1)]
    if len(hashes) <= window:
        return {min(hashes)}
    return {min(hashes[i : i + window]) for i in range(len(hashes) - window + 1)}
```

#### Algorithm 2: Ephemeral In-Memory SQL Sandbox
Implemented in `intelligence-service/sql_sandbox.py`:
Creates a transient SQLite in-memory database per test case, executes `seed_script` + per-case `test_input` (e.g., hidden extra `INSERT` rows), runs the student's query, formats pipe-delimited rows (`col1 | col2`), and performs whitespace-normalized comparison against `expected_output`.

#### Algorithm 3: Server-Authoritative Exam Deadline & Weighted Best-Score Aggregation
Implemented in `backend/src/modules/assessments/assessments.service.ts` and `assessments.scoring.ts`:
- Effective deadline is `min(startedAt + durationMins, assessment.endTime)`.
- For each problem in an assessment, the highest percentage submission score is scaled by the problem's `maxMarks`:
  $$\text{totalScore} = \sum_{p \in \text{problems}} \left(\frac{\max_{s \in \text{subs}(p)} s.\text{score}}{100} \times p.\text{maxMarks}\right)$$

#### Algorithm 4: Deterministic Per-Student Question Shuffling
Uses a Linear Congruential Generator (LCG) seeded by `attemptId` + `userId` (`deterministicShuffle` in `assessments.service.ts`) so question order varies across students while remaining consistent across page refreshes for the same student.

### 5.3 Tools Used

- **IDE & Languages:** Visual Studio Code, TypeScript 5.7, Python 3, SQL, C/C++ (`gcc`/`g++`), Java (`openjdk`)
- **Frameworks & Libraries:** React, Vite, Tailwind CSS, Express, Prisma ORM, Zod, BullMQ, Socket.IO, FastAPI, Pydantic, Tree-sitter
- **Infrastructure & Version Control:** PostgreSQL 16, Redis 7, Docker & Docker Compose, Git & GitHub, Render Cloud

### 5.4 Screenshots (Capture Guide)

Paste full-page screenshots from your running `http://localhost:5173` deployment into these placeholders:

1. **Figure 5.1 — Landing & Login Page:** `[Insert Screenshot of LandingPage / LoginPage]`
2. **Figure 5.2 — Practice & Problem Bank (36+ DSA & SQL Problems + Topic Filters):** `[Insert Screenshot of /problems showing topic pills and progress bar]`
3. **Figure 5.3 — Monaco Code & SQL Editor Execution Result:** `[Insert Screenshot of /problems/two-sum-stdin or SQL problem]`
4. **Figure 5.4 — Proctored Exam Room (Timer, Fullscreen Lock & Question Switcher):** `[Insert Screenshot of /assessments/:id/take]`
5. **Figure 5.5 — Live Contest Arena & Real-Time Leaderboard:** `[Insert Screenshot of /contests/:id]`
6. **Figure 5.6 — Faculty Assessment Report & CSV Export:** `[Insert Screenshot of /assessments/:id/report]`
7. **Figure 5.7 — Code Similarity Scan & Review Dashboard:** `[Insert Screenshot of /assessments/:id/similarity]`

### 5.5 Challenges Faced

1. **Multi-Service Host & CORS Resolution Across Local and Cloud Environments:** Frontend `VITE_API_URL` and backend `INTELLIGENCE_SERVICE_URL` differed between localhost (`http://localhost:...`), Docker network names, and Render Blueprint hostnames. Solved via `normalizeUrl()` and `resolveApiOrigin()` helpers.
2. **Private Exam-Only Question Leakage Prevention:** Standard practice listings needed to exclude questions created specifically for ongoing exams (`isPublic: false`) without breaking exam access. Solved in `problems.service.ts` and `assessments.service.ts` role/visibility guards.
3. **Prisma Seed Environment Loading on Localhost:** Running `npm run prisma:seed` from `backend/` failed when `.env` resided in the monorepo root. Solved by explicitly loading `../../.env` via `dotenv.config()` at the top of `backend/prisma/seed.ts`.
4. **Monorepo TypeScript Configuration Conflicts:** Running `tsc` on files outside `src/` caused missing `@types` scans from parent paths. Solved by pinning `typeRoots` and `types: ["node"]` in `backend/tsconfig.json`.

---

## 9. Chapter 6: Testing & Results

### 6.1 Test Cases

| Test ID | Module | Test Scenario | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-01** | Auth & RBAC | Student accesses `POST /api/problems` or `/assessments/:id/report` | Blocked with `403 Forbidden` |
| **TC-02** | Problem Bank | `GET /api/problems` as Student | Returns only `isPublic: true` problems (excludes private exam-only problems) |
| **TC-03** | Problem Seeding | Execute `npm run prisma:seed` | Upserts 36 DSA/SQL problems + demo accounts + sample exam/contest with 0 duplicates |
| **TC-04** | Code Runner | Submit valid Python/C++/Java solution vs wrong logic | `ACCEPTED` (100% score) vs `WA` / `CE` / `TLE` |
| **TC-05** | SQL Sandbox | Run `SELECT` query against sample & hidden `INSERT` row test cases | Matches pipe-delimited output (`ACCEPTED` / `WA`) without affecting PostgreSQL |
| **TC-06** | Exam Proctoring | Trigger `TAB_SWITCH` exceeding `maxStrikes` under `STRIKE_LIMIT` | Logs `SecurityEvent` and transitions attempt to `AUTO_SUBMITTED_VIOLATION` |
| **TC-07** | Similarity Engine | Compare two solutions with renamed variables & identical starter template | Starter code excluded; AST + Winnowing computes high structural score |

### 6.2 Test Results

- **Backend Compilation (`npm run build` / `tsc`):** Passed cleanly (`exit code 0`).
- **Seed Script Verification (`npm run prisma:seed`):** Passed cleanly (`exit code 0`) — `"Seed completed: 36 DSA/SQL problems + sample exam + contest ready."`
- **Live Localhost API Verification (`GET http://localhost:5000/api/problems`):** Verified HTTP `200` returning **37 problems** (36 seeded DSA/SQL problems + 1 user-created custom problem).
- **Frontend Production Build (`tsc -b && vite build`):** Verified cleanly after problem bank & UI updates (`exit code 0`).
- **End-to-End Functional Walkthroughs:** Verified registration/login flows, problem filtering, exam room flow, and Render/localhost builds during development milestones.

### 6.3 Debugging

- Resolved `DATABASE_URL` environment lookup failure in `prisma/seed.ts` by adding root `.env` resolution.
- Resolved FastAPI telemetry dependency mismatch (`get_logger` TypeError in `intelligence-service/requirements.txt`) by pinning compatible FastAPI `0.115.x`.
- Hardened `local.runner.ts` environment stripping (`safeEnv`) and output size caps to prevent child process leaks or large stdout crashes.

### 6.4 Validation

- Input schemas validated across all backend endpoints using **Zod** (`auth.schema.ts`, `problems.schema.ts`, `submissions.schema.ts`, `assessments.schema.ts`).
- SQL inputs/outputs validated via Pydantic models (`SqlExecuteRequest`, `SqlExecuteResponse`) and `SimilarityScanRequest`.
- Frontend forms validate required fields, difficulty enums, and API error messages cleanly.

### 6.5 Performance and Analysis Results

- **Problem Bank Coverage:** **36 curated problems** across **10 topic categories** (Arrays, Strings, Linked Lists, Trees, Graphs, Sorting, Searching, Dynamic Programming, Stack, SQL), each DSA problem containing **5 weighted test cases** (2 sample + 3 hidden) and SQL problems containing sample + hidden mutation test cases.
- **Similarity Complexity:** Batch scanning runs in $O(N^2 \cdot |F|)$ pairwise fingerprint comparison across $N$ submissions for a single problem, fast enough for typical college class sizes (50–200 students) in milliseconds inside Python FastAPI.
- **Sandbox Execution Guardrails:** Subprocess timeout enforced at `10,000 ms` compile / `timeLimitMs` run, and `256 KB` max stream buffer prevents runaway memory or infinite-print loops.

---

## 10. Chapter 7: Conclusion & Future Scope

### 7.1 Summary of Outcomes Against Objectives

- **Unified Platform Achieved:** Successfully consolidated practice, SQL labs, contests, proctored assessments, and plagiarism detection into one cohesive application.
- **Security & Academic Integrity:** Implemented server-authoritative timers, private exam problem isolation, strike-based auto-submission, and isolated code/SQL sandboxes.
- **Automated Evaluation & Analytics:** Reduced manual grading effort via weighted test-case evaluation, CSV assessment exports, and Tree-sitter AST + Winnowing similarity detection.

### 7.2 Limitations

1. **Open Role Selection on Public Registration:** Currently, `/register` allows selecting `STUDENT`, `FACULTY`, or `RECRUITER` without email OTP verification or admin approval gating.
2. **Process-Level Local Sandbox:** While environment variables and timeouts are restricted in `local.runner.ts`, true OS namespace/cgroups isolation requires enabling the included **Judge0 CE** Docker profile.
3. **Recruitment Drive UI:** Although `RECRUITMENT` exists in `AssessmentType` in `schema.prisma`, dedicated company recruitment pipelines are deferred.

### 7.3 Future Work

1. **Email OTP Verification & Organization-Scoped Role Onboarding:** Restrict public registration to `STUDENT` with mandatory Email OTP verification (blocking disposable domains), paired with Invite Codes and Admin approval queues for `FACULTY` and `RECRUITER` onboarding.
2. **Company Recruitment Portal:** Candidate shortlisting pipelines, resume/GitHub links, and custom hiring cutoff filters.
3. **AI-Powered Code Mentor (Gemini Integration):** Automated post-submission time/space complexity analysis, edge-case hints, and personalized practice roadmaps.

---

## 11. References

1. Schleimer, S., Wilkerson, D. S., & Aiken, A. (2003). *Winnowing: Local Algorithms for Document Fingerprinting*. Proceedings of the 2003 ACM SIGMOD International Conference on Management of Data, pp. 76–85.
2. Tree-sitter Documentation — *Incremental Parsing System for Programming Tools*. https://tree-sitter.github.io/tree-sitter/
3. Prisma ORM Documentation — *PostgreSQL Schema & Client API*. https://www.prisma.io/docs
4. FastAPI Documentation — *High-Performance Python Web Framework*. https://fastapi.tiangolo.com/
5. BullMQ & Redis Documentation — *Distributed Job Queues in Node.js*. https://docs.bullmq.io/
6. Monaco Editor Documentation — *Browser-Based Code Editor*. https://microsoft.github.io/monaco-editor/
7. Socket.IO Documentation — *Bidirectional Event-Based Real-Time Communication*. https://socket.io/docs/v4/
8. Judge0 CE Documentation — *Open-Source Online Code Execution System*. https://ce.judge0.com/
