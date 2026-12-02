# CodeArena — Configurable Security & Behavioural Monitoring Specification

## 1. Tab-Switch & Focus Loss Policy (Faculty-Configurable)

Because accidental tab switches, OS notifications, and browser interruptions can occur during online exams, **auto-submit is NOT forced by default**. Faculty explicitly choose the assessment policy when creating an exam:

| Policy (`tab_switch_policy`) | 1st Violation | Subsequent Violations | Auto-Submit? |
| :--- | :--- | :--- | :--- |
| **`WARN_AND_LOG`** *(Default)* | Shows clear warning modal to student & logs event (`WARNED`) | Records every violation with timestamp (`RECORDED`) in Faculty Report | No (faculty reviews evidence) |
| **`STRIKE_LIMIT`** | Shows warning modal (`1 / max_strikes`) & increments `violation_count` | Records violations until `violation_count >= max_strikes` | Yes, once strike limit is reached |
| **`AUTO_SUBMIT_IMMEDIATE`** | Immediately locks editor and submits attempt (`AUTO_SUBMITTED`) | Attempt already closed & session invalidated | Yes, on first violation (only when faculty explicitly enables this strict mode) |

---

## 2. Force-Submit Flow (When Auto-Submit Policy Triggers)

1. Client sets Monaco Editor to `readOnly: true` and displays termination notice.
2. Client flushes latest code + `attemptId` via `fetch(..., { keepalive: true })` (with `navigator.sendBeacon` fallback) to `POST /api/attempts/:id/force-submit`.
3. Backend verifies `status === 'IN_PROGRESS'`, persists `draft_code_json`, sets `status = 'AUTO_SUBMITTED_VIOLATION'` and `termination_reason`, invalidates `active_session_token` in Redis, and enqueues saved code to Judge0/SQL Sandbox for grading.

---

## 3. Realistic Paste & Input Monitoring

Browsers cannot reliably distinguish every external clipboard paste from internal editor activity. Therefore, CodeArena **does not claim 100% perfect external-paste detection**. Instead, it layers practical browser signals:

1. **Clipboard Restrictions (Where Supported):** Intercept `paste` / `copy` / `cut` events inside exam mode; optionally block paste or compare against an internal session buffer when `block_external_paste` is enabled.
2. **Event Monitoring:** Log `paste` length, timestamp, and editor selection delta as `security_events` for faculty review.
3. **Suspicious Burst-Input Detection:** Flag sudden large code insertions (e.g., many lines inserted in <1 second via drag-drop, extensions, or automated typing) as `BURST_INPUT` evidence.
4. **Autosave & Session Lock:** Continuous 10–15s draft autosave (`draft_code_json`) + Redis single-session token prevent duplicate logins and protect student work from network drops.
