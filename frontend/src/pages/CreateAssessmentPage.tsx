import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { api } from '../services/api';
import { AssessmentType, TabSwitchPolicy } from '../types/assessment';
import { ProblemListItem } from '../types/problem';

function toLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function CreateAssessmentPage() {
  const navigate = useNavigate();
  const [problems, setProblems] = useState<ProblemListItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Record<string, number>>({});
  const [title, setTitle] = useState('');
  const [type, setType] = useState<AssessmentType>('EXAM');
  const [startTime, setStartTime] = useState(() => toLocalDateTimeInput(new Date()));
  const [endTime, setEndTime] = useState(() =>
    toLocalDateTimeInput(new Date(Date.now() + 2 * 60 * 60 * 1000))
  );
  const [durationMins, setDurationMins] = useState(60);
  const [randomizeOrder, setRandomizeOrder] = useState(true);
  const [tabSwitchPolicy, setTabSwitchPolicy] = useState<TabSwitchPolicy>('WARN_AND_LOG');
  const [maxStrikes, setMaxStrikes] = useState(3);
  const [blockExternalPaste, setBlockExternalPaste] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get<{ problems: ProblemListItem[] }>('/problems')
      .then(({ data }) => setProblems(data.problems))
      .catch(() => setError('Failed to load problem bank.'));
  }, []);

  const toggleProblem = (id: string) => {
    setSelectedIds((prev) => {
      const next = { ...prev };
      if (next[id]) {
        delete next[id];
      } else {
        next[id] = 100;
      }
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const chosen = Object.entries(selectedIds).map(([problemId, maxMarks]) => ({
      problemId,
      maxMarks,
    }));
    if (chosen.length === 0) {
      setError('Select at least one problem for the assessment.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/assessments', {
        title,
        type,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        durationMins,
        randomizeOrder,
        tabSwitchPolicy,
        maxStrikes,
        blockExternalPaste,
        problems: chosen,
      });
      navigate('/assessments');
    } catch (err) {
      const axiosErr = err as AxiosError<{ error?: string }>;
      setError(axiosErr.response?.data?.error ?? 'Could not create assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemeBackground>
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="glass-card rounded-2xl p-7">
          <h1 className="text-2xl font-bold text-white">Create Secure Assessment</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Configure exam timing, question randomization, and proctoring policy.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. MCA Mid-Sem DSA Lab Exam"
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as AssessmentType)}
                  className="w-full rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-sm text-white"
                >
                  <option value="EXAM">EXAM</option>
                  <option value="CONTEST">CONTEST</option>
                  <option value="RECRUITMENT">RECRUITMENT</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Start Time</label>
                <input
                  type="datetime-local"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">End Time</label>
                <input
                  type="datetime-local"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Duration (mins)
                </label>
                <input
                  type="number"
                  min={5}
                  max={360}
                  value={durationMins}
                  onChange={(e) => setDurationMins(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-black/35 p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                Behavioural &amp; Tab-Switch Policy
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Tab-Switch Handling</label>
                  <select
                    value={tabSwitchPolicy}
                    onChange={(e) => setTabSwitchPolicy(e.target.value as TabSwitchPolicy)}
                    className="w-full rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-sm text-white"
                  >
                    <option value="WARN_AND_LOG">
                      Warn 1st Violation &amp; Record Subsequent (Recommended)
                    </option>
                    <option value="STRIKE_LIMIT">
                      Warn + Auto-Submit After Strike Limit
                    </option>
                    <option value="AUTO_SUBMIT_IMMEDIATE">
                      Strict Immediate Auto-Submit on 1st Switch
                    </option>
                  </select>
                </div>

                {tabSwitchPolicy === 'STRIKE_LIMIT' && (
                  <div>
                    <label className="mb-1 block text-xs text-zinc-300">Max Strikes Allowed</label>
                    <input
                      type="number"
                      min={2}
                      max={10}
                      value={maxStrikes}
                      onChange={(e) => setMaxStrikes(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-6 pt-1 text-xs text-zinc-300">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={randomizeOrder}
                    onChange={(e) => setRandomizeOrder(e.target.checked)}
                    className="accent-amber-400"
                  />
                  Randomize Question Order per Student
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={blockExternalPaste}
                    onChange={(e) => setBlockExternalPaste(e.target.checked)}
                    className="accent-amber-400"
                  />
                  Restrict Paste &amp; Log Burst Input Signals
                </label>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Select Problems ({Object.keys(selectedIds).length} chosen)
                </label>
                <Link
                  to="/problems/new?examOnly=true"
                  className="text-xs font-semibold text-amber-300 hover:underline"
                >
                  + Create Private Exam Question
                </Link>
              </div>
              <div className="max-h-60 space-y-2 overflow-y-auto rounded-xl border border-white/10 bg-black/35 p-3">
                {problems.map((p) => {
                  const checked = Boolean(selectedIds[p.id]);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2"
                    >
                      <label className="flex items-center gap-2.5 text-sm text-zinc-200">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleProblem(p.id)}
                          className="accent-amber-400"
                        />
                        <span>{p.title}</span>
                        <span className="text-xs text-zinc-500">({p.difficulty})</span>
                        {!p.isPublic && (
                          <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                            PRIVATE
                          </span>
                        )}
                      </label>
                      {checked && (
                        <input
                          type="number"
                          min={10}
                          max={500}
                          value={selectedIds[p.id]}
                          onChange={(e) =>
                            setSelectedIds((prev) => ({
                              ...prev,
                              [p.id]: Number(e.target.value),
                            }))
                          }
                          className="w-20 rounded-lg border border-white/10 bg-black/60 px-2 py-1 text-xs text-white"
                          title="Max marks"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-2.5 text-sm font-semibold text-zinc-950 transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? 'Creating Assessment...' : 'Publish Assessment'}
            </button>
          </form>
        </div>
      </main>
    </ThemeBackground>
  );
}
