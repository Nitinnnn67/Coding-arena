import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Medal, Trophy, ArrowRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

interface LeaderboardEntry {
  rank: number;
  id: string;
  name: string;
  rating: number;
  streakCount: number;
  solvedCount: number;
  organization: string;
}

interface DailyChallenge {
  date: string;
  title: string;
  slug: string;
  difficulty: string;
  topics: string[];
  solved: boolean;
}

export function LeaderboardPage() {
  const { user } = useAuth();
  const [scope, setScope] = useState<'global' | 'college'>('global');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [daily, setDaily] = useState<DailyChallenge | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ daily: DailyChallenge | null }>('/practice/daily')
      .then(({ data }) => setDaily(data.daily))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get<{ leaderboard: LeaderboardEntry[] }>('/practice/leaderboard', { params: { scope } })
      .then(({ data }) => setEntries(data.leaderboard))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, [scope]);

  return (
    <ThemeBackground>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        {daily && (
          <div className="glass-card mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
            <div>
              <span className="glass-pill rounded-full px-3 py-1 text-xs font-semibold text-amber-200">
                Daily Challenge • {daily.date}
              </span>
              <h2 className="mt-2.5 text-xl font-bold text-white">{daily.title}</h2>
              <p className="mt-1 text-xs text-zinc-400">
                {daily.difficulty} • {daily.topics.join(', ')} {daily.solved ? '• Solved today' : ''}
              </p>
            </div>
            <Link
              to={`/problems/${daily.slug}`}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:brightness-110"
            >
              Solve Daily Challenge <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2.5 text-3xl font-bold text-white">
              <Trophy className="h-7 w-7 text-amber-400" />
              Leaderboards
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Rankings based on unique problem solves, difficulty rating, and daily coding streaks.
            </p>
          </div>

          <div className="glass-pill inline-flex rounded-xl p-1">
            <button
              type="button"
              onClick={() => setScope('global')}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                scope === 'global'
                  ? 'bg-amber-500/25 text-amber-200'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Global
            </button>
            <button
              type="button"
              disabled={!user?.orgId}
              onClick={() => setScope('college')}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition disabled:opacity-40 ${
                scope === 'college'
                  ? 'bg-amber-500/25 text-amber-200'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              My College
            </button>
          </div>
        </div>

        <div className="glass-card mt-6 overflow-hidden rounded-2xl">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-black/40 text-xs uppercase text-zinc-400">
              <tr>
                <th className="px-5 py-3.5">Rank</th>
                <th className="px-5 py-3.5">Coder</th>
                <th className="px-5 py-3.5">Organisation</th>
                <th className="px-5 py-3.5">Solved</th>
                <th className="px-5 py-3.5">Streak</th>
                <th className="px-5 py-3.5 text-right">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-zinc-400">
                    Loading rankings...
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-zinc-400">
                    No ranked coders found yet.
                  </td>
                </tr>
              ) : (
                entries.map((entry) => (
                  <tr
                    key={entry.id}
                    className={
                      entry.id === user?.id ? 'bg-amber-500/10' : 'hover:bg-white/[0.02]'
                    }
                  >
                    <td className="px-5 py-3.5 font-semibold text-amber-300">
                      <span className="inline-flex items-center gap-1.5">
                        {entry.rank <= 3 && <Medal className="h-4 w-4" />}#{entry.rank}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-white">
                      {entry.name} {entry.id === user?.id ? '(You)' : ''}
                    </td>
                    <td className="px-5 py-3.5 text-zinc-400">{entry.organization}</td>
                    <td className="px-5 py-3.5 text-zinc-200">{entry.solvedCount}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 text-amber-300">
                        <Flame className="h-3.5 w-3.5" /> {entry.streakCount}d
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-white">
                      {entry.rating}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </ThemeBackground>
  );
}
