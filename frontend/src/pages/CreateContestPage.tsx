import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { api } from '../services/api';
import { ProblemListItem } from '../types/problem';

function toLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function CreateContestPage() {
  const navigate = useNavigate();
  const [problems, setProblems] = useState<ProblemListItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Record<string, number>>({});
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState(() => toLocalDateTimeInput(new Date()));
  const [endTime, setEndTime] = useState(() =>
    toLocalDateTimeInput(new Date(Date.now() + 3 * 60 * 60 * 1000))
  );
  const [durationMins, setDurationMins] = useState(90);
  const [isIntercollege, setIsIntercollege] = useState(true);
  const [teamMode, setTeamMode] = useState(false);
  const [maxTeamSize, setMaxTeamSize] = useState(3);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get<{ problems: ProblemListItem[] }>('/problems')
      .then(({ data }) => setProblems(data.problems))
      .catch(() => setError('Could not load problem bank.'));
  }, []);

  const toggleProblem = (id: string) => {
    setSelectedIds((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = 100;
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
      setError('Select at least one problem for the contest.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post<{ contest: { id: string } }>('/contests', {
        title,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        durationMins,
        isIntercollege,
        teamMode,
        maxTeamSize: teamMode ? maxTeamSize : 1,
        problems: chosen,
      });
      navigate(`/contests/${data.contest.id}`);
    } catch (err) {
      const axiosErr = err as AxiosError<{ error?: string }>;
      setError(axiosErr.response?.data?.error ?? 'Failed to create contest.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemeBackground>
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="glass-card rounded-2xl p-7">
          <h1 className="text-2xl font-bold text-white">Create Coding Competition</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Host an individual or team-based college / intercollege coding contest.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Contest Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. CodeArena Intercollege Hackathon Round 1"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
              />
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
                  min={10}
                  max={480}
                  value={durationMins}
                  onChange={(e) => setDurationMins(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 rounded-xl border border-white/10 bg-black/35 p-4 text-xs text-zinc-200">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isIntercollege}
                  onChange={(e) => setIsIntercollege(e.target.checked)}
                  className="accent-amber-400"
                />
                Open to All Colleges (Intercollege)
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={teamMode}
                  onChange={(e) => setTeamMode(e.target.checked)}
                  className="accent-amber-400"
                />
                Team Competition Mode
              </label>

              {teamMode && (
                <label className="flex items-center gap-2">
                  <span>Max Team Size:</span>
                  <input
                    type="number"
                    min={2}
                    max={5}
                    value={maxTeamSize}
                    onChange={(e) => setMaxTeamSize(Number(e.target.value))}
                    className="w-16 rounded-lg border border-white/10 bg-black/60 px-2 py-1 text-white"
                  />
                </label>
              )}
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Contest Problems ({Object.keys(selectedIds).length})
              </label>
              <div className="max-h-56 space-y-2 overflow-y-auto rounded-xl border border-white/10 bg-black/35 p-3">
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
                      </label>
                      {checked && (
                        <input
                          type="number"
                          min={10}
                          max={1000}
                          value={selectedIds[p.id]}
                          onChange={(e) =>
                            setSelectedIds((prev) => ({
                              ...prev,
                              [p.id]: Number(e.target.value),
                            }))
                          }
                          className="w-20 rounded-lg border border-white/10 bg-black/60 px-2 py-1 text-xs text-white"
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
              className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-2.5 text-sm font-semibold text-zinc-950"
            >
              {submitting ? 'Publishing Contest...' : 'Publish Contest'}
            </button>
          </form>
        </div>
      </main>
    </ThemeBackground>
  );
}
