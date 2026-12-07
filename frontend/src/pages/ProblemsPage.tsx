import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Code2, Database, Lock, Plus, Search, Sparkles } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Difficulty, ProblemListItem } from '../types/problem';

const difficultyStyles: Record<Difficulty, string> = {
  EASY: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
  MEDIUM: 'border-amber-400/30 bg-amber-500/10 text-amber-300',
  HARD: 'border-rose-400/30 bg-rose-500/10 text-rose-300',
};

const DSA_TOPICS = [
  'Arrays',
  'Strings',
  'Linked Lists',
  'Trees',
  'Graphs',
  'Sorting',
  'Searching',
  'Dynamic Programming',
  'Stack',
  'SQL',
];

export function ProblemsPage() {
  const { user } = useAuth();
  const [problems, setProblems] = useState<ProblemListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<'' | Difficulty>('');
  const [topic, setTopic] = useState('');
  const [error, setError] = useState('');
  const [daily, setDaily] = useState<{
    title: string;
    slug: string;
    difficulty: Difficulty;
    solved: boolean;
  } | null>(null);

  const canCreate = user && ['FACULTY', 'RECRUITER', 'ADMIN'].includes(user.role);

  useEffect(() => {
    api
      .get<{
        daily: { title: string; slug: string; difficulty: Difficulty; solved: boolean } | null;
      }>('/practice/daily')
      .then(({ data }) => setDaily(data.daily))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get<{ problems: ProblemListItem[] }>('/problems', {
        params: {
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(difficulty ? { difficulty } : {}),
          ...(topic.trim() ? { topic: topic.trim() } : {}),
        },
      })
      .then(({ data }) => setProblems(data.problems))
      .catch(() => setError('Could not load problems. Make sure backend & PostgreSQL are running.'))
      .finally(() => setLoading(false));
  }, [search, difficulty, topic]);

  const solvedCount = problems.filter((p) => p.solved).length;
  const easySolved = problems.filter((p) => p.difficulty === 'EASY' && p.solved).length;
  const medSolved = problems.filter((p) => p.difficulty === 'MEDIUM' && p.solved).length;
  const hardSolved = problems.filter((p) => p.difficulty === 'HARD' && p.solved).length;
  const progressPct = problems.length > 0 ? Math.round((solvedCount / problems.length) * 100) : 0;

  return (
    <ThemeBackground>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">Practice &amp; Problem Bank</h1>
            <p className="mt-1 text-sm text-zinc-400">
              Solve DSA and SQL challenges across Arrays, Strings, Linked Lists, Trees, Graphs,
              Sorting, Searching, DP &amp; SQL.
            </p>
          </div>
          {canCreate && (
            <Link
              to="/problems/new"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-sm font-semibold text-zinc-950 shadow-[0_0_24px_rgba(245,158,11,0.25)] transition hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              Create Problem
            </Link>
          )}
        </div>

        {daily && (
          <Link
            to={`/problems/${daily.slug}`}
            className="glass-card mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
          >
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-amber-300" />
              <div>
                <div className="text-xs font-semibold text-amber-200">Daily Challenge</div>
                <div className="text-sm font-bold text-white">{daily.title}</div>
              </div>
            </div>
            <span className="glass-pill rounded-full px-3 py-1 text-xs font-semibold text-amber-200">
              {daily.solved ? 'Solved Today' : `Solve (${daily.difficulty})`}
            </span>
          </Link>
        )}

        {user && problems.length > 0 && (
          <div className="glass-card mt-4 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-zinc-200">
                Progress: {solvedCount} / {problems.length} solved ({progressPct}%)
              </span>
              <div className="flex gap-3 text-zinc-400">
                <span className="text-emerald-300">Easy: {easySolved}</span>
                <span className="text-amber-300">Medium: {medSolved}</span>
                <span className="text-rose-300">Hard: {hardSolved}</span>
              </div>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="glass-card mt-4 space-y-3 rounded-2xl p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search problem title..."
                className="w-full rounded-xl border border-white/10 bg-black/40 py-2 pl-9 pr-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400/50 focus:outline-none"
              />
            </div>

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as '' | Difficulty)}
              className="rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-sm text-white focus:border-amber-400/50 focus:outline-none"
            >
              <option value="">All Difficulties</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTopic('')}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                topic === ''
                  ? 'border border-amber-400/50 bg-amber-500/20 text-amber-200'
                  : 'border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
              }`}
            >
              All Topics
            </button>
            {DSA_TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(topic === t ? '' : t)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  topic === t
                    ? 'border border-amber-400/50 bg-amber-500/20 text-amber-200'
                    : 'border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <div className="mt-6 space-y-3">
          {loading ? (
            <div className="glass-card rounded-2xl p-8 text-center text-sm text-zinc-400">
              Loading problems...
            </div>
          ) : problems.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center text-sm text-zinc-400">
              No problems found for this filter.
            </div>
          ) : (
            problems.map((p) => (
              <Link
                key={p.id}
                to={`/problems/${p.slug}`}
                className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 transition"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-amber-300">
                    {p.isSqlProblem ? (
                      <Database className="h-4 w-4" />
                    ) : (
                      <Code2 className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-white">{p.title}</h2>
                      {!p.isPublic && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                          <Lock className="h-2.5 w-2.5" /> Exam-Only
                        </span>
                      )}
                      {p.solved && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" /> Solved
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      {p.topics.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-zinc-400"
                        >
                          {t}
                        </span>
                      ))}
                      <span className="text-xs text-zinc-500">
                        • {p._count.testCases} test cases
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${difficultyStyles[p.difficulty]}`}
                  >
                    {p.difficulty}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      </main>
    </ThemeBackground>
  );
}
