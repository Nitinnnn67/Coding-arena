import { FormEvent, useEffect, useState } from 'react';
import { AxiosError } from 'axios';
import { Award, Building2, ExternalLink, Flame, Lock, Save, Trophy, User } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Organization } from '../types/auth';

interface PracticeSummary {
  totalSolved: number;
  byDifficulty: { EASY: number; MEDIUM: number; HARD: number };
  achievements: string[];
}

export function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [summary, setSummary] = useState<PracticeSummary | null>(null);

  const [name, setName] = useState(user?.name ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [branch, setBranch] = useState(user?.branch ?? '');
  const [semester, setSemester] = useState(user?.semester ?? '');
  const [githubUrl, setGithubUrl] = useState(user?.githubUrl ?? '');
  const [orgMode, setOrgMode] = useState<'existing' | 'new'>('existing');
  const [orgId, setOrgId] = useState(user?.orgId ?? '');
  const [organizationName, setOrganizationName] = useState('');

  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setBio(user.bio ?? '');
    setBranch(user.branch ?? '');
    setSemester(user.semester ?? '');
    setGithubUrl(user.githubUrl ?? '');
    setOrgId(user.orgId ?? '');
  }, [user]);

  useEffect(() => {
    api
      .get<{ organizations: Organization[] }>('/organizations')
      .then(({ data }) => setOrganizations(data.organizations))
      .catch(() => {});
    api
      .get<{ summary: PracticeSummary }>('/practice/summary')
      .then(({ data }) => setSummary(data.summary))
      .catch(() => {});
  }, []);

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      await updateProfile({
        name,
        bio,
        branch,
        semester,
        githubUrl,
        ...(orgMode === 'existing'
          ? { orgId: orgId || null }
          : organizationName.trim()
            ? { organizationName: organizationName.trim() }
            : {}),
        ...(showPasswordFields && newPassword
          ? { currentPassword, newPassword }
          : {}),
      });
      setCurrentPassword('');
      setNewPassword('');
      setOrganizationName('');
      setOrgMode('existing');
      setSuccessMsg('Profile updated successfully.');
    } catch (err) {
      const axiosErr = err as AxiosError<{ error?: string }>;
      setErrorMsg(axiosErr.response?.data?.error ?? 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ThemeBackground>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Profile Card */}
          <section className="glass-card rounded-2xl p-6 lg:col-span-5">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/15 text-xl font-extrabold text-amber-200">
                {initials}
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">{user.name}</h1>
                <p className="text-xs text-zinc-400">{user.email}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <span className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                    {user.role}
                  </span>
                  {user.organization && (
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-zinc-300">
                      {user.organization.name}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {user.bio && (
              <p className="mt-4 rounded-xl border border-white/10 bg-black/30 p-3 text-xs leading-relaxed text-zinc-300">
                {user.bio}
              </p>
            )}

            <div className="mt-4 space-y-1.5 text-xs text-zinc-400">
              {(user.branch || user.semester) && (
                <div>
                  Academic: <span className="text-zinc-200">{[user.branch, user.semester].filter(Boolean).join(' • ')}</span>
                </div>
              )}
              {user.githubUrl && (
                <a
                  href={user.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-amber-300 hover:underline"
                >
                  GitHub Profile <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <div>
                Joined: <span className="text-zinc-200">{new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/10 bg-black/35 p-3 text-center">
                <Trophy className="mx-auto h-4 w-4 text-amber-300" />
                <div className="mt-1 text-lg font-bold text-white">{user.rating}</div>
                <div className="text-[11px] text-zinc-500">Rating</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/35 p-3 text-center">
                <Flame className="mx-auto h-4 w-4 text-amber-400" />
                <div className="mt-1 text-lg font-bold text-white">{user.streakCount}d</div>
                <div className="text-[11px] text-zinc-500">Streak</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/35 p-3 text-center">
                <Award className="mx-auto h-4 w-4 text-emerald-400" />
                <div className="mt-1 text-lg font-bold text-white">{summary?.totalSolved ?? 0}</div>
                <div className="text-[11px] text-zinc-500">Solved</div>
              </div>
            </div>

            {summary && (
              <div className="mt-5 space-y-3">
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg border border-emerald-400/20 bg-emerald-500/10 py-1.5 text-emerald-300">
                    Easy: {summary.byDifficulty.EASY}
                  </div>
                  <div className="rounded-lg border border-amber-400/20 bg-amber-500/10 py-1.5 text-amber-300">
                    Med: {summary.byDifficulty.MEDIUM}
                  </div>
                  <div className="rounded-lg border border-rose-400/20 bg-rose-500/10 py-1.5 text-rose-300">
                    Hard: {summary.byDifficulty.HARD}
                  </div>
                </div>

                {summary.achievements.length > 0 && (
                  <div>
                    <div className="mb-1.5 text-xs font-semibold text-zinc-300">Badges Earned</div>
                    <div className="flex flex-wrap gap-1.5">
                      {summary.achievements.map((badge) => (
                        <span
                          key={badge}
                          className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] font-medium text-amber-200"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Right Edit Profile Form */}
          <section className="glass-card rounded-2xl p-6 sm:p-7 lg:col-span-7">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-amber-300" />
              <h2 className="text-xl font-bold text-white">Edit Profile</h2>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Update your personal info, college/organisation, or password.
            </p>

            {successMsg && (
              <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-200">
                {successMsg}
              </div>
            )}
            {errorMsg && (
              <div className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">Full Name</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">GitHub URL</label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/username"
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-amber-400/50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Course / Branch
                  </label>
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="e.g. MCA / B.Tech CSE"
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-amber-400/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Semester / Year
                  </label>
                  <input
                    type="text"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    placeholder="e.g. Sem 3"
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-amber-400/50 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Bio</label>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell others about your coding interests, stack, or goals..."
                  className="w-full rounded-xl border border-white/10 bg-black/40 p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400/50 focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-medium text-zinc-300">
                    {user.role === 'RECRUITER' ? 'Company' : 'College / Organisation'}
                  </label>
                  <button
                    type="button"
                    onClick={() => setOrgMode(orgMode === 'existing' ? 'new' : 'existing')}
                    className="text-xs text-amber-300 hover:underline"
                  >
                    {orgMode === 'existing' ? '+ Enter new college/company' : 'Select from list'}
                  </button>
                </div>

                {orgMode === 'existing' ? (
                  <select
                    value={orgId}
                    onChange={(e) => setOrgId(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                  >
                    <option value="">No organisation selected</option>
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
                      placeholder="Enter college or company name"
                      className="w-full rounded-xl border border-white/10 bg-black/40 py-2 pl-9 pr-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400/50 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                <button
                  type="button"
                  onClick={() => setShowPasswordFields((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200 hover:underline"
                >
                  <Lock className="h-3.5 w-3.5" />
                  {showPasswordFields ? 'Hide Password Change' : 'Change Password'}
                </button>

                {showPasswordFields && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Current password"
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white placeholder-zinc-500"
                    />
                    <input
                      type="password"
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password (min 6 chars)"
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-white placeholder-zinc-500"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 shadow-[0_0_24px_rgba(245,158,11,0.25)] transition hover:brightness-110 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </section>
        </div>
      </main>
    </ThemeBackground>
  );
}
