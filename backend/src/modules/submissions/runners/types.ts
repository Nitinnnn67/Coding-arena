import { ProgrammingLanguage, Verdict } from '@prisma/client';

export interface ExecutionRequest {
  language: ProgrammingLanguage;
  sourceCode: string;
  stdin: string;
  expectedOutput?: string;
  sqlSeedScript?: string | null;
  timeLimitMs: number;
  memoryLimitKb: number;
}

export interface ExecutionResult {
  verdict: Exclude<Verdict, 'PENDING' | 'RUNNING'>;
  stdout: string;
  stderr: string;
  runtimeMs: number;
  memoryKb: number;
  passed: boolean;
}

export function normalizeOutput(value: string): string {
  return value
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}
