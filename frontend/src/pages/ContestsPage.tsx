import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Globe2, Plus, Trophy, Users, Clock, ArrowRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { ContestListItem, ContestStatus } from '../types/contest';

const statusBadge: Record<ContestStatus, string> = {
  LIVE: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  UPCOMING: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
  ENDED: 'border-zinc-500/35 bg-zinc-500/15 text-zinc-300',
};

export function ContestsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [contests, setContests] = useState<ContestListItem[]>([]);
  const [filter, setFilter] = useState<'ALL' | ContestStatus>('ALL');
  const [joinTarget, setJoinTarget] = useState<ContestListItem | null>(null);
  const [teamName, setTeamName] = useState('');
  const [teamMembersInput, setTeamMembersInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const isStaff = user && ['FACULTY', 'RECRUITER', 'ADMIN'].includes(user.role);

  useEffect(() => {
    api
      .get<{ contests: ContestListItem[] }>('/contests')
      .then(({ data }) => setContests(data.contests))
      .catch(() => setError('Could not load contests.'))
      .finally(() => setLoading(false));
  }, []);

  const handleJoinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!joinTarget) return;
    setError('');
    try {
      const members = teamMembersInput
        .split(',')
        .map((m) => m.trim())
        .filter(Boolean);
      await api.post(`/contests/${joinTarget.id}/join`, {
        ...(joinTarget.teamMode ? { teamName, teamMembers: members } : {}),
      });
      const targetId = joinTarget.id;
      setJoinTarget(null);
      navigate(`/contests/${targetId}`);
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
          'Failed to join contest.'
      );
    }
  };

  const handleDirectJoin = async (contest: ContestListItem) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (contest.myAttempt) {
      navigate(`/contests/${contest.id}`);
      return;
    }
    if (contest.teamMode) {
      setJoinTarget(contest);
      return;
    }
    try {
      await api.post(`/contests/${contest.id}/join`, {});
      navigate(`/contests/${contest.id}`);
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
          'Failed to join contest.'
      );
    }
  };

  const visible = contests.filter((c) => filter === 'ALL' || c.status === filter);

  return (
    <ThemeBackground>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2.5 text-3xl font-bold text-white">
              <Trophy className="h-7 w-7 text-amber-400" />
              Coding Competitions
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              College &amp; intercollege contests with live Socket.IO scoreboards, team mode, and
              certificates.
            </p>
          </div>
          {isStaff && (
            <Link
              to="/contests/new"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:brightness-110"
            >
              <Plus className="h-4 w-4" /> Create Contest
            </Link>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {(['ALL', 'LIVE', 'UPCOMING', 'ENDED'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition ${
                filter === tab
                  ? 'border border-amber-400/50 bg-amber-500/20 text-amber-200'
                  : 'glass-pill text-zinc-400 hover:text-white'
              }`}
            >
              {tab === 'ENDED' ? 'HISTORY' : tab}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
            {error}
          </div>
        )}

        <div className="mt-6 space-y-4">
          {loading ? (
            <div className="glass-card rounded-2xl p-8 text-center text-sm text-zinc-400">
              Loading contests...
            </div>
          ) : visible.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center text-sm text-zinc-400">
              No contests in this category.
            </div>
          ) : (
            visible.map((c) => (
              <div
                key={c.id}
                className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge[c.status]}`}
                    >
                      {c.status}
                    </span>
                    <span className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] text-zinc-200">
                      <Globe2 className="h-3 w-3 text-amber-300" />
                      {c.isIntercollege ? 'Intercollege' : c.organization}
                    </span>
                    <span className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] text-zinc-200">
                      <Users className="h-3 w-3 text-amber-300" />
                      {c.teamMode ? `Team (up to ${c.maxTeamSize})` : 'Individual'}
                    </span>
                  </div>

                  <h2 className="mt-2.5 text-lg font-bold text-white">{c.title}</h2>
                  <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(c.startTime).toLocaleString()} →{' '}
                      {new Date(c.endTime).toLocaleString()}
                    </span>
                    <span>• {c.problemCount} problems</span>
                    <span>• {c.participantCount} participants</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to={`/contests/${c.id}`}
                    className="glass-pill rounded-xl px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-amber-400/40"
                  >
                    Live Scoreboard
                  </Link>
                  {c.status === 'LIVE' && (
                    <button
                      type="button"
                      onClick={() => void handleDirectJoin(c)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:brightness-110"
                    >
                      {c.myAttempt ? 'Open Contest' : 'Register & Enter'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {joinTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
            <form onSubmit={handleJoinSubmit} className="glass-card w-full max-w-md rounded-2xl p-6">
              <h2 className="text-lg font-bold text-white">Team Registration</h2>
              <p className="mt-1 text-xs text-zinc-400">
                {joinTarget.title} allows teams up to {joinTarget.maxTeamSize} members.
              </p>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Team Name</label>
                  <input
                    type="text"
                    required
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. BinaryNinjas"
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">
                    Teammates (comma separated, optional)
                  </label>
                  <input
                    type="text"
                    value={teamMembersInput}
                    onChange={(e) => setTeamMembersInput(e.target.value)}
                    placeholder="e.g. Aarav, Riya"
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setJoinTarget(null)}
                  className="glass-pill rounded-xl px-4 py-2 text-xs text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-zinc-950"
                >
                  Join Contest
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </ThemeBackground>
  );
}
