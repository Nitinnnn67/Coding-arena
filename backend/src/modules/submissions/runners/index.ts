import { env } from '../../../config/env';
import { executeWithJudge0 } from './judge0.runner';
import { executeLocally } from './local.runner';
import { executeSqlSandbox } from './sql.runner';
import { ExecutionRequest, ExecutionResult } from './types';

export async function executeTestCase(req: ExecutionRequest): Promise<ExecutionResult> {
  if (req.language === 'SQL') {
    return executeSqlSandbox(req);
  }
  if (env.codeRunnerMode === 'judge0') {
    return executeWithJudge0(req);
  }
  return executeLocally(req);
}
