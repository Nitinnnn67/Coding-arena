import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DiffEditor } from '@monaco-editor/react';
import { ArrowLeft, CheckCircle2, GitCompare, Play, ShieldAlert, XCircle } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { api } from '../services/api';
import { ProgrammingLanguage } from '../types/problem';

type SimilarityStatus = 'FLAGGED' | 'CONFIRMED' | 'DISMISSED';

interface SubmissionSnapshot {
  id: string;
  language: ProgrammingLanguage;
  sourceCode: string;
  verdict: string;
  createdAt: string;
  user: { id: string; name: string; email: string };
}

interface SimilarityReportRow {
  id: string;
  tokenScore: number;
  astScore: number;
  combinedScore: number;
  status: SimilarityStatus;
  problem: { id: string; title: string; slug: string };
  submissionA: SubmissionSnapshot;
  submissionB: SubmissionSnapshot;
}

const MONACO_LANG: Record<ProgrammingLanguage, string> = {
  PYTHON: 'python',
  JAVA: 'java',
  C: 'c',
  CPP: 'cpp',
  SQL: 'sql',
};

const statusBadge: Record<SimilarityStatus, string> = {
  FLAGGED: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
  CONFIRMED: 'border-rose-400/35 bg-rose-500/15 text-rose-200',
  DISMISSED: 'border-zinc-500/35 bg-zinc-500/15 text-zinc-300',
};

export function SimilarityReviewPage() {
  const { id } = useParams<{ id: string }>();
  const [assessmentTitle, setAssessmentTitle] = useState('');
  const [reports, setReports] = useState<SimilarityReportRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [threshold, setThreshold] = useState(60);
  const [scanning, setScanning] = useState(false);
  const [scanSummary, setScanSummary] = useState('');
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    if (!id) return;
    try {
      const { data } = await api.get<{
        assessment: { id: string; title: string };
        reports: SimilarityReportRow[];
      }>(`/assessments/${id}/similarity-reports`);
      setAssessmentTitle(data.assessment.title);
      setReports(data.reports);
      if (data.reports.length > 0) {
        setSelectedId((prev) => prev ?? data.reports[0].id);
      }
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
          'Failed to load similarity reports.'
      );
    }
  }, [id]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const handleRunScan = async () => {
    if (!id) return;
    setScanning(true);
    setError('');
    setScanSummary('');
    try {
      const { data } = await api.post<{
        parserUsed: string;
        totalPairsChecked: number;
        flaggedCount: number;
        reports: SimilarityReportRow[];
      }>(`/assessments/${id}/similarity-scan`, { threshold });
      setReports(data.reports);
      setSelectedId(data.reports[0]?.id ?? null);
      setScanSummary(
        `Scanned ${data.totalPairsChecked} student pairs (${data.parserUsed}) — ${data.flaggedCount} pairs flagged above ${threshold}%.`
      );
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
          'Similarity scan failed.'
      );
    } finally {
      setScanning(false);
    }
  };

  const handleUpdateStatus = async (reportId: string, status: SimilarityStatus) => {
    try {
      await api.patch(`/similarity/reports/${reportId}`, { status });
      setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
    } catch {
      setError('Failed to update report status.');
    }
  };

  const selected = reports.find((r) => r.id === selectedId) ?? null;

  return (
    <ThemeBackground>
      <Navbar />
      <main className="mx-auto max-w-[1440px] px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to={`/assessments/${id}/report`}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-amber-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Exam Report
            </Link>
            <h1 className="mt-2 flex items-center gap-2.5 text-2xl font-bold text-white">
              <GitCompare className="h-6 w-6 text-amber-400" />
              {assessmentTitle || 'Assessment'} — Code Similarity Review
            </h1>
            <p className="mt-1 text-xs text-zinc-400">
              AST structural + Winnowing token analysis (starter boilerplate subtracted). Scores
              indicate potential similarity for faculty review, not automatic proof.
            </p>
          </div>

          <div className="glass-card flex flex-wrap items-center gap-4 rounded-2xl px-4 py-3">
            <label className="flex items-center gap-2 text-xs text-zinc-300">
              <span>Threshold: {threshold}%</span>
              <input
                type="range"
                min={40}
                max={95}
                step={5}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="accent-amber-400"
              />
            </label>
            <button
              type="button"
              disabled={scanning}
              onClick={handleRunScan}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:brightness-110 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              {scanning ? 'Scanning ASTs...' : 'Run Similarity Scan'}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
            {error}
          </div>
        )}

        {scanSummary && (
          <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-200">
            {scanSummary}
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          <div className="glass-card rounded-2xl p-4">
            <div className="text-xs text-zinc-400">Flagged Pairs</div>
            <div className="mt-1 text-2xl font-bold text-white">{reports.length}</div>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <div className="text-xs text-zinc-400">High Risk (&ge; 85%)</div>
            <div className="mt-1 text-2xl font-bold text-rose-300">
              {reports.filter((r) => r.combinedScore >= 85).length}
            </div>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <div className="text-xs text-zinc-400">Confirmed</div>
            <div className="mt-1 text-2xl font-bold text-amber-300">
              {reports.filter((r) => r.status === 'CONFIRMED').length}
            </div>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <div className="text-xs text-zinc-400">Dismissed</div>
            <div className="mt-1 text-2xl font-bold text-zinc-300">
              {reports.filter((r) => r.status === 'DISMISSED').length}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-12">
          {/* Flagged pairs list */}
          <section className="glass-card overflow-hidden rounded-2xl lg:col-span-5">
            <div className="border-b border-white/10 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Flagged Submission Pairs
            </div>
            <div className="max-h-[540px] divide-y divide-white/5 overflow-y-auto">
              {reports.length === 0 ? (
                <div className="p-8 text-center text-sm text-zinc-400">
                  No flagged pairs yet. Click <strong>Run Similarity Scan</strong> after students
                  submit code.
                </div>
              ) : (
                reports.map((r) => {
                  const aFirst =
                    new Date(r.submissionA.createdAt) <= new Date(r.submissionB.createdAt);
                  return (
                    <div
                      key={r.id}
                      onClick={() => setSelectedId(r.id)}
                      className={`cursor-pointer p-4 transition ${
                        selectedId === r.id ? 'bg-amber-500/10' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-amber-200">
                          {r.problem.title} ({r.submissionA.language})
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusBadge[r.status]}`}
                        >
                          {r.status}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between text-sm font-medium text-white">
                        <span>
                          {r.submissionA.user.name} {aFirst ? '(First)' : ''} vs{' '}
                          {r.submissionB.user.name} {!aFirst ? '(First)' : ''}
                        </span>
                        <span className="font-bold text-rose-300">{r.combinedScore}%</span>
                      </div>

                      <div className="mt-1 text-xs text-zinc-400">
                        Token: {r.tokenScore}% • AST: {r.astScore}%
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Side-by-side Monaco Diff Viewer */}
          <section className="glass-card rounded-2xl p-4 lg:col-span-7">
            {selected ? (
              <>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <div className="text-xs text-zinc-300">
                    <div>
                      <strong className="text-white">{selected.submissionA.user.name}</strong> (
                      {new Date(selected.submissionA.createdAt).toLocaleString()})
                    </div>
                    <div className="mt-0.5">
                      <strong className="text-white">{selected.submissionB.user.name}</strong> (
                      {new Date(selected.submissionB.createdAt).toLocaleString()})
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleUpdateStatus(selected.id, 'CONFIRMED')}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" /> Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleUpdateStatus(selected.id, 'DISMISSED')}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Dismiss
                    </button>
                    {selected.status !== 'FLAGGED' && (
                      <button
                        type="button"
                        onClick={() => void handleUpdateStatus(selected.id, 'FLAGGED')}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs text-zinc-300"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reset
                      </button>
                    )}
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-white/10">
                  <DiffEditor
                    height="460px"
                    theme="vs-dark"
                    language={MONACO_LANG[selected.submissionA.language]}
                    original={selected.submissionA.sourceCode}
                    modified={selected.submissionB.sourceCode}
                    options={{
                      readOnly: true,
                      renderSideBySide: true,
                      minimap: { enabled: false },
                      fontSize: 13,
                    }}
                  />
                </div>
              </>
            ) : (
              <div className="flex h-[500px] items-center justify-center text-sm text-zinc-500">
                Select a flagged submission pair to inspect side-by-side code similarity.
              </div>
            )}
          </section>
        </div>
      </main>
    </ThemeBackground>
  );
}
