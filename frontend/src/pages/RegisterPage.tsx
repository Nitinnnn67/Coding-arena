import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import { Building2, LockKeyhole, Mail, User } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Organization, OrgType } from '../types/auth';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'FACULTY' | 'RECRUITER'>('STUDENT');
  const [orgMode, setOrgMode] = useState<'existing' | 'new'>('new');
  const [orgId, setOrgId] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get<{ organizations: Organization[] }>('/organizations')
      .then(({ data }) => {
        setOrganizations(data.organizations);
        if (data.organizations.length > 0) {
          setOrgMode('existing');
          setOrgId(data.organizations[0].id);
        }
      })
      .catch(() => {
        // Backend/DB may be offline during initial local setup
      });
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const organizationType: OrgType = role === 'RECRUITER' ? 'COMPANY' : 'COLLEGE';
      await register({
        name,
        email,
        password,
        role,
        ...(orgMode === 'existing' && orgId
          ? { orgId }
          : organizationName.trim()
            ? { organizationName: organizationName.trim(), organizationType }
            : {}),
      });
      navigate('/dashboard');
    } catch (err) {
      const axiosErr = err as AxiosError<{ error?: string }>;
      setError(axiosErr.response?.data?.error ?? 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemeBackground>
      <Navbar />
      <main className="mx-auto flex max-w-md flex-col px-6 py-12">
        <div className="glass-card rounded-2xl p-7">
          <h1 className="text-2xl font-bold text-white">Create CodeArena account</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Join your college or company workspace on CodeArena.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Role</label>
              <div className="grid grid-cols-3 gap-2">
                {(['STUDENT', 'FACULTY', 'RECRUITER'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      role === r
                        ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                        : 'border-white/10 bg-black/30 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Full Name</label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nitin Kumar"
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-2 pl-9 pr-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400/50 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-2 pl-9 pr-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400/50 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Password</label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-2 pl-9 pr-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400/50 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-medium text-zinc-300">
                  {role === 'RECRUITER' ? 'Company' : 'College / Organization'}
                </label>
                {organizations.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setOrgMode(orgMode === 'existing' ? 'new' : 'existing')}
                    className="text-xs text-amber-300 hover:underline"
                  >
                    {orgMode === 'existing' ? '+ Create new' : 'Select existing'}
                  </button>
                )}
              </div>

              {orgMode === 'existing' && organizations.length > 0 ? (
                <select
                  value={orgId}
                  onChange={(e) => setOrgId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                >
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name} ({org.type})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="relative">
                  <Building2 className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                  <input
                    type="text"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder={role === 'RECRUITER' ? 'e.g. Acme Tech Pvt Ltd' : 'e.g. ABC Institute of Technology'}
                    className="w-full rounded-xl border border-white/10 bg-black/40 py-2 pl-9 pr-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400/50 focus:outline-none"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-2.5 text-sm font-semibold text-zinc-950 shadow-[0_0_24px_rgba(245,158,11,0.24)] transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-zinc-400">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-amber-300 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </ThemeBackground>
  );
}
