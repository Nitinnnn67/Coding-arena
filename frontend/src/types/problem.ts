export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type ProgrammingLanguage = 'PYTHON' | 'JAVA' | 'C' | 'CPP' | 'SQL';
export type Verdict = 'PENDING' | 'RUNNING' | 'ACCEPTED' | 'WA' | 'TLE' | 'RE' | 'CE';

export interface TestCaseItem {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  marksWeight: number;
}

export interface ProblemListItem {
  id: string;
  title: string;
  slug: string;
  difficulty: Difficulty;
  topics: string[];
  timeLimitMs: number;
  memoryLimitKb: number;
  isPublic: boolean;
  isSqlProblem: boolean;
  solved: boolean;
  creator: { id: string; name: string };
  _count: { testCases: number; submissions: number };
}

export interface ProblemDetail {
  id: string;
  title: string;
  slug: string;
  descriptionMd: string;
  difficulty: Difficulty;
  topics: string[];
  starterCodeJson: Record<string, string>;
  sqlSeedScript: string | null;
  timeLimitMs: number;
  memoryLimitKb: number;
  isPublic: boolean;
  isSqlProblem: boolean;
  hiddenTestCount: number;
  testCases: TestCaseItem[];
  creator: { id: string; name: string };
}

export interface RunResultItem {
  testCaseId?: string;
  input: string;
  expectedOutput?: string;
  verdict: Exclude<Verdict, 'PENDING' | 'RUNNING'>;
  stdout: string;
  stderr: string;
  runtimeMs: number;
  memoryKb: number;
  passed: boolean;
}

export interface SubmissionItem {
  id: string;
  language: ProgrammingLanguage;
  verdict: Verdict;
  runtimeMs: number | null;
  memoryKb: number | null;
  passedCount: number;
  totalCount: number;
  score: number;
  createdAt: string;
  sourceCode: string;
}
