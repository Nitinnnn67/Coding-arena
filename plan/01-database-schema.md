# CodeArena — Database Schema Plan (PostgreSQL + Prisma)

Synced with `backend/prisma/schema.prisma`.

## Core Tables

### 1. `organizations`
- `id` (UUID, PK), `name` (String), `type` (`COLLEGE` | `COMPANY`), `created_at`

### 2. `users`
- `id` (UUID, PK), `org_id` (UUID, FK -> `organizations.id`), `name`, `email` (Unique), `password_hash`, `role` (`STUDENT` | `FACULTY` | `RECRUITER` | `ADMIN`), `streak_count`, `rating`, `created_at`

### 3. `problems`
- `id` (UUID, PK), `org_id`, `created_by`, `title`, `slug` (Unique), `description_md`, `difficulty` (`EASY` | `MEDIUM` | `HARD`), `topics[]`, `starter_code_json`, `sql_seed_script` (nullable, for isolated SQL Sandbox), `time_limit_ms`, `memory_limit_kb`, `is_public`, `created_at`

### 4. `test_cases`
- `id` (UUID, PK), `problem_id` (FK), `input`, `expected_output`, `is_hidden`, `marks_weight`

### 5. `assessments`
- `id` (UUID, PK), `org_id`, `created_by`, `type` (`EXAM` | `CONTEST` | `RECRUITMENT`), `title`, `start_time`, `end_time`, `duration_mins`, `randomize_order`
- `tab_switch_policy` (`WARN_AND_LOG` [default] | `STRIKE_LIMIT` | `AUTO_SUBMIT_IMMEDIATE`)
- `max_strikes` (Int, default `3`)
- `block_external_paste` (Boolean, default `true`)

### 6. `assessment_problems`
- `assessment_id` (FK), `problem_id` (FK), `max_marks`, `order_index`

### 7. `assessment_attempts`
- `id` (UUID, PK), `assessment_id` (FK), `user_id` (FK), `active_session_token` (synced with Redis), `started_at`, `submitted_at`, `status` (`IN_PROGRESS` | `SUBMITTED` | `AUTO_SUBMITTED_VIOLATION` | `EXPIRED`), `termination_reason`, `violation_count` (Int, default `0`), `draft_code_json` (10–15s autosave), `total_score`

### 8. `submissions`
- `id` (UUID, PK), `user_id`, `problem_id`, `attempt_id` (nullable), `language` (`PYTHON` | `JAVA` | `C` | `CPP` | `SQL`), `source_code`, `verdict` (`PENDING` | `RUNNING` | `ACCEPTED` | `WA` | `TLE` | `RE` | `CE`), `runtime_ms`, `memory_kb`, `passed_count`, `total_count`, `score`, `created_at`

### 9. `security_events`
- `id` (UUID, PK), `attempt_id` (FK), `event_type` (`TAB_SWITCH` | `WINDOW_BLUR` | `FULLSCREEN_EXIT` | `EXTERNAL_PASTE` | `BURST_INPUT` | `DEVTOOLS_ATTEMPT`), `action_taken` (`WARNED` | `RECORDED` | `AUTO_SUBMITTED` | `BLOCKED` | `FLAGGED`), `metadata_json`, `server_timestamp`

### 10. `similarity_reports`
- `id` (UUID, PK), `assessment_id`, `problem_id`, `submission_a_id`, `submission_b_id`, `token_score`, `ast_score`, `combined_score`, `status` (`FLAGGED` | `CONFIRMED` | `DISMISSED`)
