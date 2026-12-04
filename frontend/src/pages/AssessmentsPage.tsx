import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, FileBarChart2, Plus, ShieldAlert, PlayCircle } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { AssessmentListItem, TabSwitchPolicy } from '../types/assessment';

const policyLabel: Record<TabSwitchPolicy, string> = {
  WARN_AND_LOG: 'Warn & Log',
  STRIKE_LIMIT: 'Strike Limit',
  AUTO_SUBMIT_IMMEDIATE: 'Strict Auto-Submit',
};

export function AssessmentsPage() {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState<AssessmentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isStaff = user && ['FACULTY', 'RECRUITER', 'ADMIN'].includes(user.role);

  useEffect(() => {
    setLoading(true);
    api
      .get<{ assessments: AssessmentListItem[] }>('/assessments')
      .then(({ data }) => setAssessments(data.assessments))
      .catch(() => setError('Could not load assessments. Check backend & PostgreSQL connection.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ThemeBackground>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">Secure Examinations &amp; Assessments</h1>
            <p className="mt-1 text-sm text-zinc-400">
              Timed coding assessments with configurable tab-switch monitoring and draft autosave.
            </p>
          </div>
          {isStaff && (
            <Link
              to="/assessments/new"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-sm font-semibold text-zinc-950 shadow-[0_0_24px_rgba(245,158,11,0.25)] transition hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              Create Assessment
            </Link>
          )}
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <div className="mt-6 space-y-4">
          {loading ? (
            <div className="glass-card rounded-2xl p-8 text-center text-sm text-zinc-400">
              Loading assessments...
            </div>
          ) : assessments.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center text-sm text-zinc-400">
              No assessments scheduled yet.
            </div>
          ) : (
            assessments.map((item) => (
              <div
                key={item.id}
                className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                      {item.type}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-zinc-300">
                      <ShieldAlert className="h-3 w-3 text-amber-300" />
                      {policyLabel[item.tabSwitchPolicy]}
                      {item.tabSwitchPolicy === 'STRIKE_LIMIT' ? ` (${item.maxStrikes})` : ''}
                    </span>
                  </div>

                  <h2 className="mt-2 text-lg font-semibold text-white">{item.title}</h2>
                  <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="h-3.5 w-3.5" />
                      {new Date(item.startTime).toLocaleString()} →{' '}
                      {new Date(item.endTime).toLocaleString()}
                    </span>
                    <span>• {item.durationMins} mins</span>
                    <span>• {item._count.problems} problems</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {item.myAttempt && item.myAttempt.status !== 'IN_PROGRESS' ? (
                    <span className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-200">
                      {item.myAttempt.status} • Score: {item.myAttempt.totalScore}
                    </span>
                  ) : (
                    <Link
                      to={`/assessments/${item.id}/take`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:brightness-110"
                    >
                      <PlayCircle className="h-4 w-4" />
                      {item.myAttempt ? 'Resume Exam' : 'Start Assessment'}
                    </Link>
                  )}

                  {isStaff && (
                    <>
                      <Link
                        to={`/assessments/${item.id}/similarity`}
                        className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:border-amber-400/40"
                      >
                        Similarity
                      </Link>
                      <Link
                        to={`/assessments/${item.id}/report`}
                        className="glass-pill inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-amber-400/40"
                      >
                        <FileBarChart2 className="h-4 w-4 text-amber-300" />
                        Report ({item._count.attempts})
                      </Link>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </ThemeBackground>
  );
}
