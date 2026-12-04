import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Download, GitCompare, ShieldAlert } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { api, API_BASE_URL, tokenStorage } from '../services/api';
import { AssessmentReportData } from '../types/assessment';

export function AssessmentReportPage() {
  const { id } = useParams<{ id: string }>();
  const [report, setReport] = useState<AssessmentReportData | null>(null);
  const [expandedAttempt, setExpandedAttempt] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api
      .get<{ report: AssessmentReportData }>(`/assessments/${id}/report`)
      .then(({ data }) => setReport(data.report))
      .catch((err) => setError(err?.response?.data?.error ?? 'Could not load report.'));
  }, [id]);

  const handleDownloadCsv = async () => {
    if (!id || !report) return;
    const res = await fetch(`${API_BASE_URL}/assessments/${id}/export`, {
      headers: { Authorization: `Bearer ${tokenStorage.getAccess() ?? ''}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-results.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ThemeBackground>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        {error ? (
          <div className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
            {error}
          </div>
        ) : !report ? (
          <div className="glass-card rounded-2xl p-8 text-center text-sm text-zinc-400">
            Loading report...
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-white">{report.title} — Faculty Report</h1>
                <p className="mt-1 text-xs text-zinc-400">
                  Policy: {report.tabSwitchPolicy} • Attempts: {report.attempts.length}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Link
                  to={`/assessments/${id}/similarity`}
                  className="glass-pill inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-amber-200 hover:border-amber-400/40"
                >
                  <GitCompare className="h-4 w-4" /> Code Similarity Check
                </Link>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:brightness-110"
                >
                  <Download className="h-4 w-4" /> Export CSV
                </button>
              </div>
            </div>

            <div className="glass-card mt-6 overflow-hidden rounded-2xl">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-black/40 text-xs uppercase text-zinc-400">
                  <tr>
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Score</th>
                    <th className="px-5 py-3">Violations</th>
                    <th className="px-5 py-3">Reason</th>
                    <th className="px-5 py-3 text-right">Logs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {report.attempts.map((a) => (
                    <>
                      <tr key={a.id} className="hover:bg-white/[0.02]">
                        <td className="px-5 py-3">
                          <div className="font-medium text-white">{a.user.name}</div>
                          <div className="text-xs text-zinc-500">{a.user.email}</div>
                        </td>
                        <td className="px-5 py-3 text-xs text-zinc-200">{a.status}</td>
                        <td className="px-5 py-3 font-bold text-amber-300">{a.totalScore}</td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              a.violationCount > 0
                                ? 'bg-rose-500/15 text-rose-300'
                                : 'bg-emerald-500/15 text-emerald-300'
                            }`}
                          >
                            <ShieldAlert className="h-3 w-3" /> {a.violationCount}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-xs text-zinc-400">
                          {a.terminationReason ?? '—'}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedAttempt(expandedAttempt === a.id ? null : a.id)
                            }
                            className="text-xs font-semibold text-amber-300 hover:underline"
                          >
                            {expandedAttempt === a.id
                              ? 'Hide'
                              : `View (${a.securityEvents.length})`}
                          </button>
                        </td>
                      </tr>
                      {expandedAttempt === a.id && (
                        <tr key={`${a.id}-events`} className="bg-black/40">
                          <td colSpan={6} className="px-5 py-4">
                            {a.securityEvents.length === 0 ? (
                              <div className="text-xs text-zinc-500">
                                No suspicious activity events recorded.
                              </div>
                            ) : (
                              <div className="space-y-1.5 font-mono text-xs">
                                {a.securityEvents.map((ev) => (
                                  <div key={ev.id} className="text-zinc-300">
                                    [{new Date(ev.serverTimestamp).toLocaleTimeString()}]{' '}
                                    <span className="text-amber-300">{ev.eventType}</span> →{' '}
                                    {ev.actionTaken}
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </ThemeBackground>
  );
}
