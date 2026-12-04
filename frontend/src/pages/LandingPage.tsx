import { Code2, ShieldAlert, Trophy, Briefcase, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { useAuth } from '../context/AuthContext';

const modules = [
  {
    title: 'Practice & DSA',
    desc: 'Arrays, Trees, Graphs, and DP across Python, Java, C, C++, and SQL.',
    icon: Code2,
    href: '/problems',
  },
  {
    title: 'Secure Examinations',
    desc: 'Configurable proctoring: first-violation warnings, full logs & optional auto-submit.',
    icon: ShieldAlert,
    href: '/assessments',
  },
  {
    title: 'Live Competitions',
    desc: 'College & intercollege contests with real-time Socket.IO leaderboards.',
    icon: Trophy,
    href: '/contests',
  },
  {
    title: 'Campus Recruitment',
    desc: 'Company assessments, invite links, candidate comparison & shortlisting.',
    icon: Briefcase,
    href: '/assessments',
  },
  {
    title: 'AI & AST Similarity',
    desc: 'Tree-sitter structural similarity engine & verified AI question generator.',
    icon: Sparkles,
    href: '/assessments',
  },
];

export function LandingPage() {
  const { user } = useAuth();

  return (
    <ThemeBackground>
      <Navbar />

      <main className="mx-auto max-w-6xl px-6 py-16">
        <div className="inline-flex flex-wrap items-center gap-3">
          <span className="glass-pill rounded-full px-3.5 py-1 text-xs font-medium text-amber-200">
            Daily Challenge
          </span>
          <span className="text-sm text-zinc-400">
            Multi-organisation DSA practice, contests, and secure coding assessments.
          </span>
        </div>

        <h1 className="mt-6 max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Unified AI-Assisted Coding Practice, Competition &amp;{' '}
          <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-orange-400 bg-clip-text text-transparent">
            Secure Assessment
          </span>{' '}
          Platform
        </h1>

        <p className="mt-4 max-w-2xl text-base text-zinc-400">
          Deep obsidian-black workspace with glassmorphism surfaces, Monaco Editor, automated
          multi-language execution, behavioural monitoring, and AST similarity analysis.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to={user ? '/dashboard' : '/register'}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 shadow-[0_0_30px_rgba(245,158,11,0.28)] transition hover:brightness-110"
          >
            {user ? 'Open My Dashboard' : 'Get Started'} <ArrowRight className="h-4 w-4" />
          </Link>
          {!user && (
            <Link
              to="/login"
              className="glass-pill rounded-xl px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-white/25 hover:text-white"
            >
              Sign In (Student / Faculty / Recruiter)
            </Link>
          )}
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map(({ title, desc, icon: Icon, href }) => (
            <Link
              key={title}
              to={href}
              className="glass-card group block rounded-2xl p-6 transition duration-300"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-amber-300 transition group-hover:border-amber-400/35 group-hover:bg-amber-500/10">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-zinc-100">{title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{desc}</p>
            </Link>
          ))}
        </div>
      </main>
    </ThemeBackground>
  );
}
