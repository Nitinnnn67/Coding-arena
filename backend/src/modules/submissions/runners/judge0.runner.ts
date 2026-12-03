import { ProgrammingLanguage } from '@prisma/client';
import { env } from '../../../config/env';
import { ExecutionRequest, ExecutionResult, normalizeOutput } from './types';

const JUDGE0_LANGUAGE_IDS: Partial<Record<ProgrammingLanguage, number>> = {
  C: 50,
  CPP: 54,
  JAVA: 62,
  PYTHON: 71,
};

interface Judge0SubmissionResponse {
  stdout: string | null;
  stderr: string | null;
  compile_output: string | null;
  message: string | null;
  time: string | null;
  memory: number | null;
  status: { id: number; description: string };
}

export async function executeWithJudge0(req: ExecutionRequest): Promise<ExecutionResult> {
  const languageId = JUDGE0_LANGUAGE_IDS[req.language];
  if (!languageId) {
    return {
      verdict: 'CE',
      stdout: '',
      stderr: `Unsupported language for Judge0: ${req.language}`,
      runtimeMs: 0,
      memoryKb: 0,
      passed: false,
    };
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const authToken = process.env.JUDGE0_AUTH_TOKEN;
  if (authToken) {
    headers['X-Auth-Token'] = authToken;
  }

  const res = await fetch(`${env.judge0Url}/submissions?base64_encoded=false&wait=true`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      source_code: req.sourceCode,
      language_id: languageId,
      stdin: req.stdin,
      cpu_time_limit: Math.max(1, req.timeLimitMs / 1000),
      memory_limit: req.memoryLimitKb,
    }),
  });

  if (!res.ok) {
    throw new Error(`Judge0 error (${res.status}): ${await res.text()}`);
  }

  const data = (await res.json()) as Judge0SubmissionResponse;
  const stdout = data.stdout ?? '';
  const stderr = data.compile_output ?? data.stderr ?? data.message ?? '';
  const runtimeMs = data.time ? Math.round(Number(data.time) * 1000) : 0;
  const memoryKb = data.memory ?? 0;

  if (data.status.id === 6) {
    return { verdict: 'CE', stdout, stderr, runtimeMs, memoryKb, passed: false };
  }
  if (data.status.id === 5) {
    return { verdict: 'TLE', stdout, stderr: stderr || 'Time Limit Exceeded', runtimeMs, memoryKb, passed: false };
  }
  if (data.status.id >= 7) {
    return { verdict: 'RE', stdout, stderr: stderr || data.status.description, runtimeMs, memoryKb, passed: false };
  }

  if (req.expectedOutput !== undefined) {
    const passed = normalizeOutput(stdout) === normalizeOutput(req.expectedOutput);
    return {
      verdict: passed ? 'ACCEPTED' : 'WA',
      stdout,
      stderr,
      runtimeMs,
      memoryKb,
      passed,
    };
  }

  return { verdict: 'ACCEPTED', stdout, stderr, runtimeMs, memoryKb, passed: true };
}
