import { env } from '../../../config/env';
import { ExecutionRequest, ExecutionResult } from './types';

interface SqlServiceResponse {
  verdict: 'ACCEPTED' | 'WA' | 'RE';
  stdout: string;
  stderr: string;
  runtime_ms: number;
  passed: boolean | null;
}

export async function executeSqlSandbox(req: ExecutionRequest): Promise<ExecutionResult> {
  let res: Response;
  try {
    res = await fetch(`${env.intelligenceServiceUrl}/sql/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        seed_script: req.sqlSeedScript ?? '',
        test_input: req.stdin,
        query: req.sourceCode,
        expected_output: req.expectedOutput ?? null,
      }),
    });
  } catch {
    return {
      verdict: 'RE',
      stdout: '',
      stderr:
        'SQL Sandbox service is offline. Start intelligence-service (uvicorn main:app --port 8000).',
      runtimeMs: 0,
      memoryKb: 0,
      passed: false,
    };
  }

  if (!res.ok) {
    return {
      verdict: 'RE',
      stdout: '',
      stderr: `SQL Sandbox error (${res.status}): ${await res.text()}`,
      runtimeMs: 0,
      memoryKb: 0,
      passed: false,
    };
  }

  const data = (await res.json()) as SqlServiceResponse;
  return {
    verdict: data.verdict,
    stdout: data.stdout,
    stderr: data.stderr,
    runtimeMs: data.runtime_ms,
    memoryKb: 0,
    passed: data.passed ?? true,
  };
}
