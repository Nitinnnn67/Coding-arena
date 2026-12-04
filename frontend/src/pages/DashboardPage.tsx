import { Link } from 'react-router-dom';
import { Flame, Trophy, Code2, ShieldCheck, FileCode2, Users, Briefcase } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/auth';

const roleActions: Record<UserRole, Array<{ title: string; desc: string; tag: string; href?: string }>> = {
  STUDENT: [
    { title: 'DSA Practice Arena', desc: 'Solve Arrays, Strings, Trees, Graphs, DP & SQL problems.', tag: 'Open Arena', href: '/problems' },
    { title: 'Secure Exams & Assessments', desc: 'Attempt timed college exams with configurable proctoring.', tag: 'Open Exams', href: '/assessments' },
    { title: 'Coding Competitions', desc: 'Join live college & intercollege contests with real-time scoreboards.', tag: 'Open Contests', href: '/contests' },
    { title: 'Leaderboards & Streaks', desc: 'Track your daily challenge streak and college ranking.', tag: 'View Rankings', href: '/leaderboard' },
    { title: 'My Profile', desc: 'Update your bio, branch, GitHub link, college & password.', tag: 'Edit Profile', href: '/profile' },
  ],
  FACULTY: [
    { title: 'Problem Bank Manager', desc: 'Create DSA/SQL problems with sample & hidden test cases.', tag: 'Create Problem', href: '/problems/new' },
    { title: 'Exam & Assessment Builder', desc: 'Configure timers, randomization & tab-switch policies.', tag: 'Create Exam', href: '/assessments/new' },
    { title: 'Exam Reports & Similarity', desc: 'Inspect behavioural logs, AST similarity diffs & CSV exports.', tag: 'View Reports', href: '/assessments' },
    { title: 'Coding Contests', desc: 'Host college/intercollege competitions with live leaderboards.', tag: 'Manage Contests', href: '/contests' },
  ],
  RECRUITER: [
    { title: 'Hiring Assessments', desc: 'Create company-specific coding rounds and proctoring rules.', tag: 'Create Assessment', href: '/assessments/new' },
    { title: 'Candidate Reports', desc: 'Review candidate scores, violation timelines & CSV exports.', tag: 'View Reports', href: '/assessments' },
    { title: 'Question Library', desc: 'Curate role-specific technical problem sets.', tag: 'Create Problem', href: '/problems/new' },
  ],
  ADMIN: [
    { title: 'Global Leaderboard', desc: 'Monitor student coding ratings, streaks & problem solves.', tag: 'View Rankings', href: '/leaderboard' },
    { title: 'Problem Bank & Runner', desc: 'Manage DSA/SQL problems and test execution.', tag: 'Open Problems', href: '/problems' },
    { title: 'Assessments & Security', desc: 'Review cross-organisation exams & behavioural logs.', tag: 'Open Exams', href: '/assessments' },
    { title: 'Coding Contests', desc: 'Manage college & intercollege coding competitions.', tag: 'Open Contests', href: '/contests' },
  ],
};

export function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;

  const actions = roleActions[user.role];

  return (
    <ThemeBackground>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="glass-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="glass-pill rounded-full px-3 py-1 text-xs font-semibold text-amber-200">
                {user.role} WORKSPACE
              </span>
              <h1 className="mt-3 text-3xl font-bold text-white">Welcome, {user.name}</h1>
              <p className="mt-1 text-sm text-zinc-400">
                {user.email}
                {user.organization ? ` • ${user.organization.name} (${user.organization.type})` : ''}
              </p>
            </div>

            {user.role === 'STUDENT' && (
              <div className="flex gap-3">
                <div className="glass-pill flex items-center gap-2 rounded-xl px-4 py-2.5">
                  <Flame className="h-5 w-5 text-amber-400" />
                  <div>
                    <div className="text-xs text-zinc-400">Streak</div>
                    <div className="text-sm font-bold text-white">{user.streakCount} days</div>
                  </div>
                </div>
                <div className="glass-pill flex items-center gap-2 rounded-xl px-4 py-2.5">
                  <Trophy className="h-5 w-5 text-amber-300" />
                  <div>
                    <div className="text-xs text-zinc-400">Rating</div>
                    <div className="text-sm font-bold text-white">{user.rating}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-black/30 p-4">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <Code2 className="h-4 w-4 text-amber-300" /> Submissions
              </div>
              <div className="mt-1 text-2xl font-bold text-white">{user.stats?.submissions ?? 0}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/30 p-4">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <ShieldCheck className="h-4 w-4 text-amber-300" /> Exam Attempts
              </div>
              <div className="mt-1 text-2xl font-bold text-white">{user.stats?.attempts ?? 0}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/30 p-4">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <FileCode2 className="h-4 w-4 text-amber-300" /> Problems Created
              </div>
              <div className="mt-1 text-2xl font-bold text-white">{user.stats?.createdProblems ?? 0}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/30 p-4">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                {user.role === 'RECRUITER' ? (
                  <Briefcase className="h-4 w-4 text-amber-300" />
                ) : (
                  <Users className="h-4 w-4 text-amber-300" />
                )}
                Assessments Created
              </div>
              <div className="mt-1 text-2xl font-bold text-white">{user.stats?.createdAssessments ?? 0}</div>
            </div>
          </div>
        </div>

        <h2 className="mt-10 text-lg font-semibold text-zinc-200">Workspace Modules</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          {actions.map((item) => {
            const cardBody = (
              <>
                <span className="inline-block rounded-full border border-amber-400/25 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
                  {item.tag}
                </span>
                <h3 className="mt-3 text-base font-semibold text-white">{item.title}</h3>
                <p className="mt-1.5 text-sm text-zinc-400">{item.desc}</p>
              </>
            );
            return item.href ? (
              <Link key={item.title} to={item.href} className="glass-card block rounded-2xl p-6 transition">
                {cardBody}
              </Link>
            ) : (
              <div key={item.title} className="glass-card rounded-2xl p-6 transition">
                {cardBody}
              </div>
            );
          })}
        </div>
      </main>
    </ThemeBackground>
  );
}
