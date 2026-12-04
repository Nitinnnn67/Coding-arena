import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { Award, Code2, Medal, Printer, Radio, Trophy } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { useAuth } from '../context/AuthContext';
import { api, API_ORIGIN } from '../services/api';
import { ContestCertificate, ContestLeaderboardPayload } from '../types/contest';

export function ContestArenaPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [data, setData] = useState<ContestLeaderboardPayload | null>(null);
  const [certificate, setCertificate] = useState<ContestCertificate | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api
      .get<ContestLeaderboardPayload>(`/contests/${id}/leaderboard`)
      .then((res) => setData(res.data))
      .catch(() => setError('Could not load contest scoreboard.'));

    const socket = io(API_ORIGIN || undefined, { path: '/socket.io' });
    socket.emit('join:contest', id);
    socket.on('contest:leaderboard', (payload: ContestLeaderboardPayload) => {
      if (payload.contest.id === id) {
        setData(payload);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [id]);

  const handleLoadCertificate = async () => {
    if (!id) return;
    setError('');
    try {
      const res = await api.get<{ certificate: ContestCertificate }>(`/contests/${id}/certificate`);
      setCertificate(res.data.certificate);
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
          'Participate in the contest first to unlock your certificate.'
      );
    }
  };

  return (
    <ThemeBackground>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        {error && (
          <div className="mb-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
            {error}
          </div>
        )}

        {!data ? (
          <div className="glass-card rounded-2xl p-8 text-center text-sm text-zinc-400">
            Loading live contest scoreboard...
          </div>
        ) : (
          <>
            <div className="glass-card rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-emerald-300">
                      <Radio className="h-3 w-3 animate-pulse" /> Live Socket.IO Scoreboard
                    </span>
                    <span className="text-xs text-zinc-400">
                      {data.contest.isIntercollege ? 'Intercollege' : data.contest.organization} •{' '}
                      {data.contest.teamMode ? 'Team Mode' : 'Individual'}
                    </span>
                  </div>
                  <h1 className="mt-3 text-2xl font-bold text-white">{data.contest.title}</h1>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {user && (
                    <>
                      <button
                        type="button"
                        onClick={handleLoadCertificate}
                        className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-amber-200 hover:border-amber-400/40"
                      >
                        <Award className="h-4 w-4" /> Certificate
                      </button>
                      <Link
                        to={`/assessments/${data.contest.id}/take`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-xs font-semibold text-zinc-950"
                      >
                        <Code2 className="h-4 w-4" /> Solve Contest Problems
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="glass-card mt-6 overflow-x-auto rounded-2xl">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-black/40 text-xs uppercase text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Rank</th>
                    <th className="px-4 py-3">Participant / Team</th>
                    <th className="px-4 py-3">Organisation</th>
                    {data.contest.problems.map((p, idx) => (
                      <th key={p.id} className="px-3 py-3 text-center">
                        Q{idx + 1}
                      </th>
                    ))}
                    <th className="px-4 py-3 text-center">Penalty</th>
                    <th className="px-4 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.leaderboard.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5 + data.contest.problems.length}
                        className="px-5 py-8 text-center text-zinc-400"
                      >
                        No participants registered yet.
                      </td>
                    </tr>
                  ) : (
                    data.leaderboard.map((row) => (
                      <tr
                        key={row.attemptId}
                        className={
                          row.userId === user?.id ? 'bg-amber-500/10' : 'hover:bg-white/[0.02]'
                        }
                      >
                        <td className="px-4 py-3 font-bold text-amber-300">
                          <span className="inline-flex items-center gap-1">
                            {row.rank <= 3 && <Medal className="h-4 w-4" />}#{row.rank}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-white">
                            {row.teamName ? `${row.teamName} (${row.participantName})` : row.participantName}
                          </div>
                          {row.teamMembers.length > 0 && (
                            <div className="text-xs text-zinc-500">
                              Members: {row.teamMembers.join(', ')}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-400">{row.organization}</td>
                        {row.problemBreakdown.map((pb) => (
                          <td key={pb.problemId} className="px-3 py-3 text-center text-xs">
                            <span
                              className={`inline-block rounded-md px-2 py-0.5 font-semibold ${
                                pb.solved
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : pb.attempts > 0
                                    ? 'bg-rose-500/15 text-rose-300'
                                    : 'text-zinc-600'
                              }`}
                            >
                              {pb.attempts > 0 ? pb.score : '—'}
                            </span>
                          </td>
                        ))}
                        <td className="px-4 py-3 text-center text-xs text-zinc-400">
                          {row.penaltyMinutes}m
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-white">
                          {row.totalScore}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {certificate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
            <div className="glass-card w-full max-w-2xl rounded-2xl border-amber-400/40 p-8 text-center">
              <Trophy className="mx-auto h-12 w-12 text-amber-400" />
              <div className="mt-2 text-xs font-semibold uppercase tracking-[0.25em] text-amber-300">
                Certificate of Achievement
              </div>
              <h2 className="mt-4 text-3xl font-extrabold text-white">
                {certificate.teamName
                  ? `${certificate.teamName} — ${certificate.participantName}`
                  : certificate.participantName}
              </h2>
              <p className="mt-2 text-sm text-zinc-300">
                {certificate.organization}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                Has participated in <strong className="text-white">{certificate.contestTitle}</strong>{' '}
                organized by <strong className="text-white">{certificate.organizer}</strong> and
                achieved <strong className="text-amber-300">Rank #{certificate.rank}</strong> out of{' '}
                {certificate.totalParticipants} participants with a score of{' '}
                <strong className="text-emerald-300">{certificate.totalScore}</strong>.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-between border-t border-white/10 pt-4 text-xs text-zinc-500">
                <span>Issued: {new Date(certificate.issuedAt).toLocaleDateString()}</span>
                <span>Verification ID: {certificate.certificateCode}</span>
              </div>
              <div className="mt-6 flex justify-center gap-3 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-zinc-950"
                >
                  <Printer className="h-4 w-4" /> Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => setCertificate(null)}
                  className="glass-pill rounded-xl px-4 py-2 text-xs text-zinc-300"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </ThemeBackground>
  );
}
