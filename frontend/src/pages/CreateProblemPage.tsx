import { FormEvent, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AxiosError } from 'axios';
import { Lock, Plus, Trash2 } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ThemeBackground } from '../components/ThemeBackground';
import { api } from '../services/api';
import { Difficulty } from '../types/problem';

interface TestCaseDraft {
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  marksWeight: number;
}

const DEFAULT_STARTER = {
  PYTHON: 'def solve():\n    # Write your solution here\n    pass\n\nif __name__ == "__main__":\n    solve()\n',
  CPP: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n',
  JAVA: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}\n',
  C: '#include <stdio.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n',
  SQL: '-- Write your SQL query here\nSELECT * FROM employees;\n',
};

export function CreateProblemPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('EASY');
  const [topicsInput, setTopicsInput] = useState('Arrays, Hashing');
  const [descriptionMd, setDescriptionMd] = useState('');
  const [timeLimitMs, setTimeLimitMs] = useState(2000);
  const [memoryLimitKb, setMemoryLimitKb] = useState(262144);
  const [isPrivateExamOnly, setIsPrivateExamOnly] = useState(
    searchParams.get('examOnly') === 'true'
  );
  const [isSqlProblem, setIsSqlProblem] = useState(false);
  const [sqlSeedScript, setSqlSeedScript] = useState('');
  const [testCases, setTestCases] = useState<TestCaseDraft[]>([
    { input: '', expectedOutput: '', isHidden: false, marksWeight: 20 },
    { input: '', expectedOutput: '', isHidden: true, marksWeight: 80 },
  ]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const addTestCase = () => {
    setTestCases((prev) => [
      ...prev,
      { input: '', expectedOutput: '', isHidden: true, marksWeight: 40 },
    ]);
  };

  const removeTestCase = (index: number) => {
    if (testCases.length <= 1) return;
    setTestCases((prev) => prev.filter((_, idx) => idx !== index));
  };

  const updateTestCase = (index: number, patch: Partial<TestCaseDraft>) => {
    setTestCases((prev) => prev.map((tc, idx) => (idx === index ? { ...tc, ...patch } : tc)));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const hasHidden = testCases.some((tc) => tc.isHidden);
    if (!hasHidden) {
      setError('Add at least one Hidden test case so solutions cannot hardcode sample outputs.');
      return;
    }

    setSubmitting(true);
    try {
      const topics = topicsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const { data } = await api.post<{ problem: { slug: string } }>('/problems', {
        title,
        difficulty,
        topics: topics.length > 0 ? topics : ['General'],
        descriptionMd,
        timeLimitMs,
        memoryLimitKb,
        isPublic: !isPrivateExamOnly,
        starterCodeJson: DEFAULT_STARTER,
        ...(isSqlProblem && sqlSeedScript.trim() ? { sqlSeedScript } : {}),
        testCases,
      });

      navigate(isPrivateExamOnly ? '/assessments/new' : `/problems/${data.problem.slug}`);
    } catch (err) {
      const axiosErr = err as AxiosError<{ error?: string }>;
      setError(axiosErr.response?.data?.error ?? 'Failed to create problem.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemeBackground>
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="glass-card rounded-2xl p-7">
          <h1 className="text-2xl font-bold text-white">Create Coding / SQL Problem</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Configure problem statement, visibility, execution limits, and sample/hidden test cases.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Two Sum"
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-amber-400/50 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                  className="w-full rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                >
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Topics (comma separated)
                </label>
                <input
                  type="text"
                  required
                  value={topicsInput}
                  onChange={(e) => setTopicsInput(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Time Limit (ms)
                </label>
                <input
                  type="number"
                  min={500}
                  max={15000}
                  value={timeLimitMs}
                  onChange={(e) => setTimeLimitMs(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Memory Limit (KB)
                </label>
                <input
                  type="number"
                  min={32768}
                  max={1048576}
                  value={memoryLimitKb}
                  onChange={(e) => setMemoryLimitKb(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-xl border border-amber-400/20 bg-amber-500/5 p-4">
              <label className="flex items-center gap-2.5 text-sm font-medium text-amber-100">
                <input
                  type="checkbox"
                  checked={isPrivateExamOnly}
                  onChange={(e) => setIsPrivateExamOnly(e.target.checked)}
                  className="accent-amber-400"
                />
                <Lock className="h-4 w-4 text-amber-300" />
                Private (Exam-Only — Hide from Student Practice Bank)
              </label>
              <p className="mt-1 pl-6 text-xs text-zinc-400">
                Enable this for exam/test questions so students cannot see or practice them before
                the exam starts.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Problem Description (Markdown supported)
              </label>
              <textarea
                rows={5}
                required
                value={descriptionMd}
                onChange={(e) => setDescriptionMd(e.target.value)}
                placeholder="Describe problem statement, input/output format, and constraints..."
                className="w-full rounded-xl border border-white/10 bg-black/40 p-3 text-sm text-white placeholder-zinc-500 focus:border-amber-400/50 focus:outline-none"
              />
            </div>

            <div className="rounded-xl border border-white/10 bg-black/30 p-4">
              <label className="flex items-center gap-2 text-sm font-medium text-zinc-200">
                <input
                  type="checkbox"
                  checked={isSqlProblem}
                  onChange={(e) => setIsSqlProblem(e.target.checked)}
                  className="rounded border-white/20 bg-black/60 accent-amber-400"
                />
                SQL Sandbox Problem (uses isolated SQLite schema instead of stdin/stdout)
              </label>

              {isSqlProblem && (
                <textarea
                  rows={4}
                  value={sqlSeedScript}
                  onChange={(e) => setSqlSeedScript(e.target.value)}
                  placeholder="CREATE TABLE employees (id INT, name TEXT, salary INT); INSERT INTO employees VALUES (1, 'Aarav', 90000);"
                  className="mt-3 w-full rounded-xl border border-white/10 bg-black/50 p-3 font-mono text-xs text-amber-100 placeholder-zinc-500 focus:border-amber-400/50 focus:outline-none"
                />
              )}
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">
                  Test Cases (at least 1 hidden test required)
                </h2>
                <button
                  type="button"
                  onClick={addTestCase}
                  className="glass-pill inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-medium text-amber-200 hover:border-amber-400/40"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Test Case
                </button>
              </div>

              <div className="space-y-3">
                {testCases.map((tc, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-white/10 bg-black/35 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-zinc-300">
                        Test Case #{idx + 1}
                      </span>
                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-1.5 text-xs text-zinc-300">
                          <input
                            type="checkbox"
                            checked={tc.isHidden}
                            onChange={(e) => updateTestCase(idx, { isHidden: e.target.checked })}
                            className="accent-amber-400"
                          />
                          Hidden
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={tc.marksWeight}
                          onChange={(e) =>
                            updateTestCase(idx, { marksWeight: Number(e.target.value) })
                          }
                          className="w-20 rounded-lg border border-white/10 bg-black/50 px-2 py-1 text-xs text-white"
                          title="Marks weight"
                        />
                        {testCases.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeTestCase(idx)}
                            className="text-red-300 hover:text-red-200"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <textarea
                        rows={2}
                        value={tc.input}
                        onChange={(e) => updateTestCase(idx, { input: e.target.value })}
                        placeholder="Standard Input (or extra SQL seed)"
                        className="w-full rounded-lg border border-white/10 bg-black/50 p-2 font-mono text-xs text-white placeholder-zinc-500"
                      />
                      <textarea
                        rows={2}
                        required
                        value={tc.expectedOutput}
                        onChange={(e) => updateTestCase(idx, { expectedOutput: e.target.value })}
                        placeholder="Expected Output"
                        className="w-full rounded-lg border border-white/10 bg-black/50 p-2 font-mono text-xs text-white placeholder-zinc-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-2.5 text-sm font-semibold text-zinc-950 shadow-[0_0_24px_rgba(245,158,11,0.25)] transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? 'Publishing Problem...' : 'Publish Problem'}
            </button>
          </form>
        </div>
      </main>
    </ThemeBackground>
  );
}
