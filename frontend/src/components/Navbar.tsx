import { Code2, LogOut, LayoutDashboard, TerminalSquare, Trophy, ShieldCheck, Swords, UserCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="glass-nav sticky top-0 z-20 px-6 py-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <div className="flex items-center gap-5">
          <Link to="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-500/10 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.18)]">
              <Code2 className="h-5 w-5" />
            </span>
            <span>CodeArena</span>
          </Link>

          <Link
            to="/problems"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 transition hover:text-amber-300"
          >
            <TerminalSquare className="h-3.5 w-3.5 text-amber-300" />
            Problems
          </Link>
          <Link
            to="/leaderboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 transition hover:text-amber-300"
          >
            <Trophy className="h-3.5 w-3.5 text-amber-300" />
            Leaderboard
          </Link>
          <Link
            to="/contests"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 transition hover:text-amber-300"
          >
            <Swords className="h-3.5 w-3.5 text-amber-300" />
            Contests
          </Link>
          {user && (
            <Link
              to="/assessments"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 transition hover:text-amber-300"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
              Exams
            </Link>
          )}
        </div>

        <nav className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/profile"
                className="glass-pill hidden items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium text-amber-200 transition hover:border-amber-400/40 md:inline-flex"
              >
                <UserCircle2 className="h-3.5 w-3.5" />
                {user.name} ({user.role})
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-amber-400/35 hover:text-white"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-amber-300" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/25 bg-red-500/10 px-3.5 py-1.5 text-xs font-medium text-red-200 transition hover:bg-red-500/20"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="glass-pill rounded-lg px-4 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:text-white"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-lg border border-amber-400/30 bg-amber-500/15 px-4 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
              >
                Create Account
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
