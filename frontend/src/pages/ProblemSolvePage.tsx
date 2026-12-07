import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { io } from 'socket.io-client';
import { Play, Send, CheckCircle2, XCircle, Clock, Terminal } from 'lucide-react';
import { MarkdownView } from '../components/MarkdownView';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { useAuth } from '../context/AuthContext';
import { api, API_ORIGIN } from '../services/api';
import {
  ProblemDetail,
  ProgrammingLanguage,
  RunResultItem,
  SubmissionItem,
  Verdict,
} from '../types/problem';

const MONACO_LANG_MAP: Record<ProgrammingLanguage, string> = {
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

const verdictBadge: Record<Verdict, string> = {
  PENDING: 'border-zinc-500/40 bg-zinc-500/10 text-zinc-300',
  RUNNING: 'border-amber-400/40 bg-amber-500/10 text-amber-300',
  ACCEPTED: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  WA: 'border-rose-400/40 bg-rose-500/15 text-rose-300',
  TLE: 'border-orange-400/40 bg-orange-500/15 text-orange-300',
  RE: 'border-red-400/40 bg-red-500/15 text-red-300',
  CE: 'border-purple-400/40 bg-purple-500/15 text-purple-300',
};

export function ProblemSolvePage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const [problem, setProblem] = useState<ProblemDetail | null>(null);
  const [language, setLanguage] = useState<ProgrammingLanguage>('PYTHON');
  const [code, setCode] = useState(FALLBACK_STARTER.PYTHON);
  const [leftTab, setLeftTab] = useState<'description' | 'submissions'>('description');
  const [useCustomInput, setUseCustomInput] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [runResults, setRunResults] = useState<RunResultItem[] | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [activeVerdict, setActiveVerdict] = useState<string>('');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadSubmissions = useCallback(async (problemId: string) => {
    if (!user) return;
    try {
      const { data } = await api.get<{ submissions: SubmissionItem[] }>(
        `/submissions/problem/${problemId}`
      );
      setSubmissions(data.submissions);
    } catch {
      // Ignore if unauthenticated
    }
  }, [user]);

  useEffect(() => {
    if (!slug) return;
    api
      .get<{ problem: ProblemDetail }>(`/problems/${slug}`)
      .then(({ data }) => {
        setProblem(data.problem);
        const defaultLang: ProgrammingLanguage = data.problem.isSqlProblem ? 'SQL' : 'PYTHON';
        setLanguage(defaultLang);
        setCode(data.problem.starterCodeJson?.[defaultLang] ?? FALLBACK_STARTER[defaultLang]);
        void loadSubmissions(data.problem.id);
      })
      .catch(() => setError('Problem could not be loaded.'));
  }, [slug, loadSubmissions]);

  useEffect(() => {
    if (!user || !problem) return;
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
        if (payload.problemId !== problem.id) return;
        setActiveVerdict(
          payload.passedCount !== undefined
            ? `${payload.verdict} (${payload.passedCount}/${payload.totalCount} cases • ${payload.runtimeMs ?? 0}ms)`
            : payload.verdict
        );
        void loadSubmissions(problem.id);
        if (payload.verdict !== 'RUNNING' && payload.verdict !== 'PENDING') {
          setSubmitting(false);
        }
      }
    );

    return () => {
      socket.disconnect();
    };
  }, [user, problem, loadSubmissions]);

  const handleLanguageChange = (nextLang: ProgrammingLanguage) => {
    setLanguage(nextLang);
    setCode(problem?.starterCodeJson?.[nextLang] ?? FALLBACK_STARTER[nextLang]);
  };

  const handleRun = async () => {
    if (!problem) return;
    setRunning(true);
    setError('');
    try {
      const { data } = await api.post<{ results: RunResultItem[] }>('/submissions/run', {
        problemId: problem.id,
        language,
        sourceCode: code,
        ...(useCustomInput ? { customInput } : {}),
      });
      setRunResults(data.results);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Execution failed.');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!problem) return;
    setSubmitting(true);
    setError('');
    setActiveVerdict('PENDING');
    try {
      const { data } = await api.post<{ submission: SubmissionItem }>('/submissions/submit', {
        problemId: problem.id,
        language,
        sourceCode: code,
      });
      setLeftTab('submissions');
      void loadSubmissions(problem.id);

      // Fallback poll in case Socket.IO event finishes before listener attached
      const poll = setInterval(async () => {
        try {
          const res = await api.get<{ submission: SubmissionItem }>(
            `/submissions/${data.submission.id}`
          );
          const s = res.data.submission;
          if (s.verdict !== 'PENDING' && s.verdict !== 'RUNNING') {
            clearInterval(poll);
            setActiveVerdict(`${s.verdict} (${s.passedCount}/${s.totalCount} cases • ${s.runtimeMs ?? 0}ms)`);
            setSubmitting(false);
            void loadSubmissions(problem.id);
          }
        } catch {
          clearInterval(poll);
          setSubmitting(false);
        }
      }, 1500);
    } catch (err: unknown) {
      setSubmitting(false);
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Submission failed.');
    }
  };

  if (!problem && !error) {
    return (
      <ThemeBackground>
        <Navbar />
        <div className="p-12 text-center text-sm text-zinc-400">Loading workspace...</div>
      </ThemeBackground>
    );
  }

  return (
    <ThemeBackground>
      <Navbar />
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        {error && (
          <div className="mb-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
            {error}
          </div>
        )}

        {problem && (
          <div className="grid gap-4 lg:grid-cols-12">
            {/* Left pane: Problem statement & submissions */}
            <section className="glass-card flex flex-col rounded-2xl p-5 lg:col-span-5">
              <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                <button
                  type="button"
                  onClick={() => setLeftTab('description')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    leftTab === 'description'
                      ? 'bg-amber-500/20 text-amber-200'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Description
                </button>
                <button
                  type="button"
                  onClick={() => setLeftTab('submissions')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    leftTab === 'submissions'
                      ? 'bg-amber-500/20 text-amber-200'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Submissions ({submissions.length})
                </button>
              </div>

              {leftTab === 'description' ? (
                <div className="mt-4 space-y-4 overflow-y-auto">
                  <div>
                    <h1 className="text-2xl font-bold text-white">{problem.title}</h1>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 font-semibold text-amber-200">
                        {problem.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {problem.timeLimitMs} ms
                      </span>
                      <span>• {problem.hiddenTestCount} hidden tests</span>
                    </div>
                  </div>

                  <MarkdownView content={problem.descriptionMd} />

                  {problem.sqlSeedScript && (
                    <div className="rounded-xl border border-white/10 bg-black/40 p-3">
                      <div className="text-xs font-semibold text-amber-200">SQL Schema Setup</div>
                      <pre className="mt-2 overflow-x-auto font-mono text-xs text-zinc-300">
                        {problem.sqlSeedScript}
                      </pre>
                    </div>
                  )}

                  <div className="space-y-2.5">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Sample Test Cases
                    </h2>
                    {problem.testCases.map((tc, idx) => (
                      <div
                        key={tc.id}
                        className="rounded-xl border border-white/10 bg-black/35 p-3 font-mono text-xs"
                      >
                        <div className="text-zinc-400">Sample #{idx + 1}</div>
                        <div className="mt-1.5 text-zinc-200">
                          <span className="text-zinc-500">Input: </span>
                          {tc.input || '(empty)'}
                        </div>
                        <div className="mt-1 text-emerald-300">
                          <span className="text-zinc-500">Expected: </span>
                          {tc.expectedOutput}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-2.5 overflow-y-auto">
                  {submissions.length === 0 ? (
                    <p className="text-sm text-zinc-400">No submissions yet.</p>
                  ) : (
                    submissions.map((sub) => (
                      <div
                        key={sub.id}
                        onClick={() => setCode(sub.sourceCode)}
                        className="cursor-pointer rounded-xl border border-white/10 bg-black/35 p-3 transition hover:border-amber-400/35"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${verdictBadge[sub.verdict]}`}
                          >
                            {sub.verdict}
                          </span>
                          <span className="text-xs text-zinc-500">
                            {sub.language} • {sub.passedCount}/{sub.totalCount} passed
                          </span>
                        </div>
                        <div className="mt-1.5 text-xs text-zinc-400">
                          Score: {sub.score}% • Runtime: {sub.runtimeMs ?? 0} ms (click to load code)
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </section>

            {/* Right pane: Monaco Editor + Runner Console */}
            <section className="glass-card flex flex-col rounded-2xl p-4 lg:col-span-7">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value as ProgrammingLanguage)}
                  className="rounded-xl border border-white/10 bg-black/60 px-3 py-1.5 text-xs font-semibold text-white focus:border-amber-400/50 focus:outline-none"
                >
                  {problem.isSqlProblem ? (
                    <option value="SQL">SQL (SQLite Sandbox)</option>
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
                    disabled={running || !user}
                    onClick={handleRun}
                    className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold text-zinc-100 transition hover:border-amber-400/40 disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5 text-amber-300" />
                    {running ? 'Running...' : 'Run'}
                  </button>
                  <button
                    type="button"
                    disabled={submitting || !user}
                    onClick={handleSubmit}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-1.5 text-xs font-semibold text-zinc-950 shadow-[0_0_20px_rgba(245,158,11,0.25)] transition hover:brightness-110 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {submitting ? 'Evaluating...' : 'Submit'}
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-white/10">
                <Editor
                  height="420px"
                  theme="vs-dark"
                  language={MONACO_LANG_MAP[language]}
                  value={code}
                  onChange={(val) => setCode(val ?? '')}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                  }}
                />
              </div>

              <div className="mt-3 rounded-xl border border-white/10 bg-black/40 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
                    <Terminal className="h-3.5 w-3.5 text-amber-300" /> Output Console
                  </div>
                  <label className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <input
                      type="checkbox"
                      checked={useCustomInput}
                      onChange={(e) => setUseCustomInput(e.target.checked)}
                      className="accent-amber-400"
                    />
                    Custom Input
                  </label>
                </div>

                {useCustomInput && (
                  <textarea
                    rows={2}
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Enter custom stdin..."
                    className="mt-2 w-full rounded-lg border border-white/10 bg-black/60 p-2 font-mono text-xs text-white placeholder-zinc-500"
                  />
                )}

                {activeVerdict && (
                  <div className="mt-2 rounded-lg border border-amber-400/25 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200">
                    Latest Submission: {activeVerdict}
                  </div>
                )}

                {runResults && (
                  <div className="mt-2 space-y-2">
                    {runResults.map((res, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-white/10 bg-black/50 p-2.5 font-mono text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 font-semibold">
                            {res.passed ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5 text-rose-400" />
                            )}
                            Case #{idx + 1}: {res.verdict}
                          </span>
                          <span className="text-zinc-500">{res.runtimeMs} ms</span>
                        </div>
                        {res.stdout && (
                          <div className="mt-1 text-zinc-200">Output: {res.stdout}</div>
                        )}
                        {!res.passed && res.expectedOutput !== undefined && (
                          <div className="mt-0.5 text-emerald-300">
                            Expected: {res.expectedOutput}
                          </div>
                        )}
                        {res.stderr && (
                          <div className="mt-1 text-rose-300">Error: {res.stderr}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </ThemeBackground>
  );
}
