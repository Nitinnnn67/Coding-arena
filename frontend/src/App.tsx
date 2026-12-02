import { Code2, ShieldAlert, Trophy, Briefcase, Sparkles, ArrowRight } from 'lucide-react';
import { ThemeBackground } from './components/ThemeBackground';

const modules = [
  {
    title: 'Practice & DSA',
    desc: 'Arrays, Trees, Graphs, and DP across Python, Java, C, C++, and SQL.',
    icon: Code2,
  },
  {
    title: 'Secure Examinations',
    desc: 'Configurable proctoring: first-violation warnings, full logs & optional auto-submit.',
    icon: ShieldAlert,
  },
  {
    title: 'Live Competitions',
    desc: 'College & intercollege contests with real-time Socket.IO leaderboards.',
    icon: Trophy,
  },
  {
    title: 'Campus Recruitment',
    desc: 'Company assessments, invite links, candidate comparison & shortlisting.',
    icon: Briefcase,
  },
  {
    title: 'AI & AST Similarity',
    desc: 'Tree-sitter structural similarity engine & verified AI question generator.',
    icon: Sparkles,
  },
];

export default function App() {
  return (
    <ThemeBackground>
      <header className="glass-nav sticky top-0 z-20 px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-500/10 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.18)]">
              <Code2 className="h-5 w-5" />
            </span>
            <span>CodeArena</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="glass-pill rounded-full px-3.5 py-1 text-xs font-medium text-amber-200/90">
              Obsidian Glass UI
            </span>
            <button
              type="button"
              className="rounded-lg border border-amber-400/30 bg-amber-500/15 px-4 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
            >
              Sign In
            </button>
          </div>
        </div>
      </header>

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
          Deep obsidian-black workspace with warm ambient lighting, glassmorphism surfaces, Monaco
          Editor, automated multi-language evaluation, and AST similarity analysis.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 shadow-[0_0_30px_rgba(245,158,11,0.28)] transition hover:brightness-110"
          >
            Start Practicing <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="glass-pill rounded-xl px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-white/25 hover:text-white"
          >
            Faculty &amp; Recruiter Portal
          </button>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map(({ title, desc, icon: Icon }) => (
            <div
              key={title}
              className="glass-card group rounded-2xl p-6 transition duration-300"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-amber-300 transition group-hover:border-amber-400/35 group-hover:bg-amber-500/10">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-zinc-100">{title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{desc}</p>
            </div>
          ))}
        </div>
      </main>
    </ThemeBackground>
  );
}
