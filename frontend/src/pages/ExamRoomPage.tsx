import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { io } from 'socket.io-client';
import { AlertTriangle, CheckCircle2, Clock, Lock, Play, Send, ShieldAlert, Trophy } from 'lucide-react';
import { MarkdownView } from '../components/MarkdownView';
import { ThemeBackground } from '../components/ThemeBackground';
import { useAuth } from '../context/AuthContext';
import { api, API_ORIGIN } from '../services/api';
import {
  ExamProblemItem,
  ExamSessionPayload,
  SecurityEventResult,
  TabSwitchPolicy,
} from '../types/assessment';
import { ProgrammingLanguage, RunResultItem, SubmissionItem, Verdict } from '../types/problem';

const MONACO_LANG: Record<ProgrammingLanguage, string> = {
  PYTHON: 'python',
  JAVA: 'java',
  C: 'c',
  CPP: 'cpp',
  SQL: 'sql',
};

const FALLBACK_STARTER: Record<ProgrammingLanguage, string> = {
  PYTHON: 'def solve():\n    pass\n\nif __name__ == "__main__":\n    solve()\n',
  JAVA: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n    }\n}\n',
  C: '#include <stdio.h>\n\nint main() {\n    return 0;\n}\n',
  CPP: '#include <iostream>\nusing namespace std;\n\nint main() {\n    return 0;\n}\n',
  SQL: 'SELECT 1;\n',
};

const policyDescriptions: Record<TabSwitchPolicy, string> = {
  WARN_AND_LOG:
    'First focus/tab violation shows a warning; subsequent violations are logged for faculty review.',
  STRIKE_LIMIT:
    'Violations are warned and recorded; reaching the strike limit automatically submits your exam.',
  AUTO_SUBMIT_IMMEDIATE:
    'Strict mode enabled by faculty: leaving the exam tab or fullscreen immediately auto-submits your test.',
};

export function ExamRoomPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [session, setSession] = useState<ExamSessionPayload | null>(null);
  const [enteredExam, setEnteredExam] = useState(false);
  const [activeProblemIdx, setActiveProblemIdx] = useState(0);
  const [drafts, setDrafts] = useState<
    Record<string, { language: ProgrammingLanguage; code: string }>
  >({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [violationCount, setViolationCount] = useState(0);
  const [warningModal, setWarningModal] = useState<string | null>(null);
  const [terminatedReason, setTerminatedReason] = useState<string | null>(null);
  const [runResults, setRunResults] = useState<RunResultItem[] | null>(null);
  const [submitStatus, setSubmitStatus] = useState('');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState('Saved');
  const [actionError, setActionError] = useState('');
  const [fatalError, setFatalError] = useState('');

  const internalClipboardRef = useRef<string>('');
  const prevCodeLenRef = useRef<number>(0);
  const lastInternalPasteAtRef = useRef<number>(0);
  const draftsRef = useRef(drafts);
  draftsRef.current = drafts;

  useEffect(() => {
    if (!id) return;
    api
      .post<ExamSessionPayload>(`/assessments/${id}/start`)
      .then(({ data }) => {
        setSession(data);
        setSecondsLeft(data.attempt.secondsLeft);
        setViolationCount(data.attempt.violationCount);

        const initialDrafts: Record<string, { language: ProgrammingLanguage; code: string }> = {};
        for (const p of data.problems) {
          const saved = data.attempt.draftCodeJson?.[p.id];
          const defaultLang: ProgrammingLanguage = p.isSqlProblem ? 'SQL' : 'PYTHON';
          initialDrafts[p.id] = saved ?? {
            language: defaultLang,
            code: p.starterCodeJson?.[defaultLang] ?? FALLBACK_STARTER[defaultLang],
          };
        }
        setDrafts(initialDrafts);
      })
      .catch((err) => {
        setFatalError(err?.response?.data?.error ?? 'Unable to enter assessment.');
      });
  }, [id]);

  const activeProblem: ExamProblemItem | undefined = session?.problems[activeProblemIdx];
  const currentDraft = activeProblem ? drafts[activeProblem.id] : undefined;
  const isProctored = session?.assessment.type !== 'CONTEST';

  // Reset tracked code length whenever switching problems so Q1 -> Q2 doesn't trigger false BURST_INPUT
  useEffect(() => {
    prevCodeLenRef.current = currentDraft?.code.length ?? 0;
    setRunResults(null);
    setActionError('');
  }, [activeProblem?.id]);

  // Live verdict listener via Socket.IO
  useEffect(() => {
    if (!user || !session) return;
    const socket = io(API_ORIGIN || undefined, { path: '/socket.io' });
    socket.emit('join:user', user.id);

    socket.on(
      'submission:update',
      (payload: {
        submissionId: string;
        problemId: string;
        verdict: Verdict;
        passedCount?: number;
        totalCount?: number;
        runtimeMs?: number;
      }) => {
        if (payload.problemId !== activeProblem?.id) return;
        setSubmitStatus(
          payload.passedCount !== undefined
            ? `${payload.verdict} (${payload.passedCount}/${payload.totalCount} cases • ${payload.runtimeMs ?? 0}ms)`
            : payload.verdict
        );
        if (payload.verdict !== 'PENDING' && payload.verdict !== 'RUNNING') {
          setSubmitting(false);
        }
      }
    );

    return () => {
      socket.disconnect();
    };
  }, [user, session, activeProblem?.id]);

  const handleFinalSubmit = useCallback(
    async (reason = 'MANUAL_SUBMIT') => {
      if (!session || terminatedReason) return;
      try {
        await api.post(`/assessments/attempts/${session.attempt.id}/submit`, {
          reason,
          drafts: draftsRef.current,
        });
        setTerminatedReason(
          reason === 'TIME_UP'
            ? 'Time expired — your assessment has been submitted.'
            : 'Your assessment has been submitted successfully.'
        );
        if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => {});
        }
      } catch (err: unknown) {
        setActionError(
          (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
            'Submit failed.'
        );
      }
    },
    [session, terminatedReason]
  );

  // Countdown timer
  useEffect(() => {
    if (!enteredExam || terminatedReason || !session) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          void handleFinalSubmit('TIME_UP');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [enteredExam, terminatedReason, session, handleFinalSubmit]);

  // 12-second autosave loop
  useEffect(() => {
    if (!enteredExam || terminatedReason || !session || !activeProblem) return;
    const interval = setInterval(() => {
      const draft = draftsRef.current[activeProblem.id];
      if (!draft) return;
      setAutosaveStatus('Saving...');
      api
        .put(`/assessments/attempts/${session.attempt.id}/draft`, {
          problemId: activeProblem.id,
          language: draft.language,
          code: draft.code,
          sessionToken: session.attempt.sessionToken,
        })
        .then(() => setAutosaveStatus('Saved'))
        .catch(() => setAutosaveStatus('Autosave warning'));
    }, 12000);
    return () => clearInterval(interval);
  }, [enteredExam, terminatedReason, session, activeProblem]);

  const reportSecurityEvent = useCallback(
    async (
      eventType:
        | 'TAB_SWITCH'
        | 'WINDOW_BLUR'
        | 'FULLSCREEN_EXIT'
        | 'EXTERNAL_PASTE'
        | 'BURST_INPUT',
      metadata: Record<string, unknown> = {}
    ) => {
      if (!session || terminatedReason || !isProctored) return;
      try {
        const { data } = await api.post<SecurityEventResult>(
          `/assessments/attempts/${session.attempt.id}/security-event`,
          {
            eventType,
            sessionToken: session.attempt.sessionToken ?? undefined,
            metadata,
            drafts: draftsRef.current,
          }
        );
        setViolationCount(data.violationCount);
        if (data.autoSubmitted) {
          setTerminatedReason(data.message);
        } else if (data.actionTaken === 'WARNED' || data.actionTaken === 'RECORDED') {
          setWarningModal(data.message);
        }
      } catch {
        // Non-fatal
      }
    },
    [session, terminatedReason, isProctored]
  );

  // Tab-switch, blur, fullscreen exit listeners (active only in proctored exams/assessments)
  useEffect(() => {
    if (!enteredExam || terminatedReason || !session || !isProctored) return;

    const onVisibilityChange = () => {
      if (document.hidden) {
        void reportSecurityEvent('TAB_SWITCH', { visibilityState: document.visibilityState });
      }
    };
    const onBlur = () => {
      if (!document.hidden) {
        void reportSecurityEvent('WINDOW_BLUR');
      }
    };
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        void reportSecurityEvent('FULLSCREEN_EXIT');
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onBlur);
    document.addEventListener('fullscreenchange', onFullscreenChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [enteredExam, terminatedReason, session, isProctored, reportSecurityEvent]);

  const handleEnterWorkspace = async () => {
    if (isProctored) {
      try {
        await document.documentElement.requestFullscreen();
      } catch {
        // Browser may decline fullscreen; still allow entering exam
      }
    }
    setEnteredExam(true);
  };

  const handleCodeChange = (nextCode: string) => {
    if (!activeProblem || !currentDraft) return;
    const delta = nextCode.length - prevCodeLenRef.current;
    prevCodeLenRef.current = nextCode.length;

    if (isProctored && delta > 150 && Date.now() - lastInternalPasteAtRef.current > 1000) {
      void reportSecurityEvent('BURST_INPUT', { charsAdded: delta, problemId: activeProblem.id });
    }

    setDrafts((prev) => ({
      ...prev,
      [activeProblem.id]: { ...currentDraft, code: nextCode },
    }));
  };

  const handleRunSample = async () => {
    if (!activeProblem || !currentDraft || !session) return;
    setRunning(true);
    setActionError('');
    setSubmitStatus('');
    try {
      const { data } = await api.post<{ results: RunResultItem[] }>('/submissions/run', {
        problemId: activeProblem.id,
        attemptId: session.attempt.id,
        language: currentDraft.language,
        sourceCode: currentDraft.code,
      });
      setRunResults(data.results);
    } catch (err: unknown) {
      setActionError(
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
          'Run failed.'
      );
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitProblem = async () => {
    if (!activeProblem || !currentDraft || !session) return;
    setSubmitting(true);
    setActionError('');
    setSubmitStatus('PENDING — evaluating hidden tests...');
    try {
      const { data } = await api.post<{ submission: { id: string } }>('/submissions/submit', {
        problemId: activeProblem.id,
        language: currentDraft.language,
        sourceCode: currentDraft.code,
        attemptId: session.attempt.id,
      });

      const poll = setInterval(async () => {
        try {
          const res = await api.get<{ submission: SubmissionItem }>(
            `/submissions/${data.submission.id}`
          );
          const s = res.data.submission;
          if (s.verdict !== 'PENDING' && s.verdict !== 'RUNNING') {
            clearInterval(poll);
            setSubmitStatus(
              `${s.verdict} (${s.passedCount}/${s.totalCount} cases • ${s.runtimeMs ?? 0}ms)`
            );
            setSubmitting(false);
          }
        } catch {
          clearInterval(poll);
          setSubmitting(false);
        }
      }, 1500);
    } catch (err: unknown) {
      setSubmitting(false);
      setSubmitStatus('');
      setActionError(
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
          'Submit failed.'
      );
    }
  };

  if (fatalError) {
    return (
      <ThemeBackground>
        <div className="mx-auto max-w-lg px-6 py-20">
          <div className="glass-card rounded-2xl p-8 text-center">
            <ShieldAlert className="mx-auto h-10 w-10 text-rose-400" />
            <h1 className="mt-4 text-xl font-bold text-white">Assessment Unavailable</h1>
            <p className="mt-2 text-sm text-zinc-400">{fatalError}</p>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mt-6 rounded-xl bg-amber-400 px-5 py-2 text-sm font-semibold text-zinc-950"
            >
              Go Back
            </button>
          </div>
        </div>
      </ThemeBackground>
    );
  }

  if (!session) {
    return (
      <ThemeBackground>
        <div className="p-16 text-center text-sm text-zinc-400">Loading workspace...</div>
      </ThemeBackground>
    );
  }

  if (terminatedReason) {
    const backPath = isProctored ? '/assessments' : `/contests/${session.assessment.id}`;
    return (
      <ThemeBackground>
        <div className="mx-auto max-w-lg px-6 py-20">
          <div className="glass-card rounded-2xl p-8 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
            <h1 className="mt-4 text-2xl font-bold text-white">
              {isProctored ? 'Assessment Closed' : 'Contest Attempt Submitted'}
            </h1>
            <p className="mt-2 text-sm text-zinc-300">{terminatedReason}</p>
            {isProctored && (
              <p className="mt-3 text-xs text-zinc-500">
                Recorded behavioural events: {violationCount}
              </p>
            )}
            <button
              type="button"
              onClick={() => navigate(backPath)}
              className="mt-6 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-semibold text-zinc-950"
            >
              {isProctored ? 'Return to Assessments' : 'View Live Contest Scoreboard'}
            </button>
          </div>
        </div>
      </ThemeBackground>
    );
  }

  if (!enteredExam) {
    return (
      <ThemeBackground>
        <div className="mx-auto max-w-xl px-6 py-16">
          <div className="glass-card rounded-2xl p-8">
            <span className="glass-pill rounded-full px-3 py-1 text-xs font-semibold text-amber-200">
              {session.assessment.type} • {session.assessment.durationMins} MINS
            </span>
            <h1 className="mt-4 text-2xl font-bold text-white">{session.assessment.title}</h1>
            <p className="mt-2 text-sm text-zinc-300">
              {isProctored
                ? policyDescriptions[session.assessment.tabSwitchPolicy]
                : 'Open coding competition — solve problems and submit before the timer ends.'}
            </p>
            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-xs text-zinc-400">
              <li>Questions: {session.problems.length}</li>
              <li>Code is autosaved every 12 seconds.</li>
              {isProctored && <li>Clipboard restrictions &amp; burst-input logging are active.</li>}
            </ul>
            <button
              type="button"
              onClick={handleEnterWorkspace}
              className="mt-6 w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-3 text-sm font-semibold text-zinc-950"
            >
              {isProctored ? 'Enter Fullscreen & Begin Assessment' : 'Enter Contest Workspace'}
            </button>
          </div>
        </div>
      </ThemeBackground>
    );
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <ThemeBackground>
      <header className="glass-nav sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 px-6 py-3">
        <div className="flex items-center gap-3">
          {isProctored ? (
            <Lock className="h-4 w-4 text-amber-300" />
          ) : (
            <Trophy className="h-4 w-4 text-amber-300" />
          )}
          <span className="text-sm font-bold text-white">{session.assessment.title}</span>
          <span className="text-xs text-zinc-400">({autosaveStatus})</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-amber-200">
            <Clock className="h-3.5 w-3.5" />
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </span>
          {isProctored && (
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-zinc-300">
              Violations: {violationCount}
            </span>
          )}
          <button
            type="button"
            onClick={() => void handleFinalSubmit('MANUAL_SUBMIT')}
            className="rounded-xl bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
          >
            {isProctored ? 'Finish & Submit Exam' : 'Finish Contest'}
          </button>
        </div>
      </header>

      {warningModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="glass-card max-w-md rounded-2xl p-6 text-center">
            <AlertTriangle className="mx-auto h-9 w-9 text-amber-400" />
            <h2 className="mt-3 text-lg font-bold text-white">Proctoring Notice</h2>
            <p className="mt-2 text-sm text-zinc-300">{warningModal}</p>
            <button
              type="button"
              onClick={() => {
                setWarningModal(null);
                if (isProctored && !document.fullscreenElement) {
                  void document.documentElement.requestFullscreen().catch(() => {});
                }
              }}
              className="mt-5 rounded-xl bg-amber-400 px-5 py-2 text-xs font-semibold text-zinc-950"
            >
              Return to Exam
            </button>
          </div>
        </div>
      )}

      {activeProblem && currentDraft && (
        <main className="mx-auto grid max-w-[1440px] gap-4 px-4 py-5 lg:grid-cols-12">
          <section className="glass-card rounded-2xl p-5 lg:col-span-5">
            <div className="mb-4 flex flex-wrap gap-2 border-b border-white/10 pb-3">
              {session.problems.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActiveProblemIdx(idx)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    idx === activeProblemIdx
                      ? 'bg-amber-500/20 text-amber-200'
                      : 'bg-white/[0.04] text-zinc-400 hover:text-white'
                  }`}
                >
                  Q{idx + 1} ({p.maxMarks}m)
                </button>
              ))}
            </div>

            <h2 className="text-xl font-bold text-white">{activeProblem.title}</h2>
            <div className="mt-3">
              <MarkdownView content={activeProblem.descriptionMd} />
            </div>

            <div className="mt-5 space-y-2">
              {activeProblem.sampleTestCases.map((tc, i) => (
                <div
                  key={tc.id}
                  className="rounded-xl border border-white/10 bg-black/40 p-3 font-mono text-xs"
                >
                  <div className="text-zinc-400">Sample #{i + 1}</div>
                  <div className="mt-1 text-zinc-200">Input: {tc.input || '(empty)'}</div>
                  <div className="mt-1 text-emerald-300">Expected: {tc.expectedOutput}</div>
                </div>
              ))}
            </div>
          </section>

          <section
            className="glass-card rounded-2xl p-4 lg:col-span-7"
            onPaste={(e) => {
              if (!isProctored) return;
              const pastedText = e.clipboardData?.getData('text') ?? '';
              if (pastedText && pastedText === internalClipboardRef.current) {
                lastInternalPasteAtRef.current = Date.now();
                return;
              }
              if (session.assessment.blockExternalPaste) {
                e.preventDefault();
                void reportSecurityEvent('EXTERNAL_PASTE', { length: pastedText.length });
                setWarningModal('External paste is restricted during this assessment.');
              }
            }}
            onCopy={() => {
              const sel = window.getSelection()?.toString() ?? '';
              if (sel) internalClipboardRef.current = sel;
            }}
          >
            {actionError && (
              <div className="mb-3 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                {actionError}
              </div>
            )}

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <select
                value={currentDraft.language}
                onChange={(e) => {
                  const nextLang = e.target.value as ProgrammingLanguage;
                  const nextCode =
                    activeProblem.starterCodeJson?.[nextLang] ?? FALLBACK_STARTER[nextLang];
                  prevCodeLenRef.current = nextCode.length;
                  setDrafts((prev) => ({
                    ...prev,
                    [activeProblem.id]: {
                      language: nextLang,
                      code: nextCode,
                    },
                  }));
                }}
                className="rounded-xl border border-white/10 bg-black/60 px-3 py-1.5 text-xs font-semibold text-white"
              >
                {activeProblem.isSqlProblem ? (
                  <option value="SQL">SQL</option>
                ) : (
                  <>
                    <option value="PYTHON">Python 3</option>
                    <option value="CPP">C++</option>
                    <option value="JAVA">Java</option>
                    <option value="C">C</option>
                  </>
                )}
              </select>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={running}
                  onClick={handleRunSample}
                  className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5 text-amber-300" />
                  {running ? 'Running...' : 'Run Sample'}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitProblem}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-semibold text-zinc-950 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? 'Evaluating...' : `Submit Q${activeProblemIdx + 1}`}
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/10">
              <Editor
                height="400px"
                theme="vs-dark"
                language={MONACO_LANG[currentDraft.language]}
                value={currentDraft.code}
                onChange={(v) => handleCodeChange(v ?? '')}
                options={{ minimap: { enabled: false }, fontSize: 14, automaticLayout: true }}
              />
            </div>

            {submitStatus && (
              <div className="mt-3 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200">
                Latest Q{activeProblemIdx + 1} Verdict: {submitStatus}
              </div>
            )}

            {runResults && (
              <div className="mt-3 space-y-2">
                {runResults.map((r, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-white/10 bg-black/45 p-2.5 font-mono text-xs"
                  >
                    <div>
                      Sample #{i + 1}: {r.verdict} ({r.runtimeMs} ms)
                    </div>
                    {r.stdout && <div className="text-zinc-300">Out: {r.stdout}</div>}
                    {r.stderr && <div className="text-rose-300">Err: {r.stderr}</div>}
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      )}
    </ThemeBackground>
  );
}
