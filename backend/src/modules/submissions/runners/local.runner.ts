import { spawn } from 'child_process';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { ExecutionRequest, ExecutionResult, normalizeOutput } from './types';

const MAX_OUTPUT_BYTES = 262144; // 256 KB cap per stream

function runProcess(
  command: string,
  args: string[],
  cwd: string,
  stdin: string,
  timeoutMs: number
): Promise<{ stdout: string; stderr: string; exitCode: number | null; timedOut: boolean; runtimeMs: number }> {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const safeEnv: NodeJS.ProcessEnv = {
      PATH: process.env.PATH,
      TMP: os.tmpdir(),
      TEMP: os.tmpdir(),
      ...(process.env.SYSTEMROOT ? { SYSTEMROOT: process.env.SYSTEMROOT } : {}),
    };
    const child = spawn(command, args, { cwd, windowsHide: true, env: safeEnv });
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => {
      if (stdout.length < MAX_OUTPUT_BYTES) {
        stdout += chunk.toString().slice(0, MAX_OUTPUT_BYTES - stdout.length);
      } else {
        child.kill('SIGKILL');
      }
    });
    child.stderr.on('data', (chunk: Buffer) => {
      if (stderr.length < MAX_OUTPUT_BYTES) {
        stderr += chunk.toString().slice(0, MAX_OUTPUT_BYTES - stderr.length);
      }
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({
        stdout,
        stderr,
        exitCode: code,
        timedOut,
        runtimeMs: Date.now() - started,
      });
    });

    if (stdin) {
      child.stdin.write(stdin);
    }
    child.stdin.end();
  });
}

export async function executeLocally(req: ExecutionRequest): Promise<ExecutionResult> {
  const workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'codearena-'));
  try {
    let runCmd = '';
    let runArgs: string[] = [];

    if (req.language === 'PYTHON') {
      const file = path.join(workDir, 'main.py');
      await fs.writeFile(file, req.sourceCode, 'utf8');
      runCmd = 'python';
      runArgs = [file];
    } else if (req.language === 'C' || req.language === 'CPP') {
      const isCpp = req.language === 'CPP';
      const srcFile = path.join(workDir, isCpp ? 'main.cpp' : 'main.c');
      const outFile = path.join(workDir, process.platform === 'win32' ? 'main.exe' : 'main');
      await fs.writeFile(srcFile, req.sourceCode, 'utf8');
      const compiler = isCpp ? 'g++' : 'gcc';
      try {
        const compile = await runProcess(compiler, [srcFile, '-O2', '-o', outFile], workDir, '', 10000);
        if (compile.exitCode !== 0) {
          return {
            verdict: 'CE',
            stdout: compile.stdout,
            stderr: compile.stderr || 'Compilation failed',
            runtimeMs: compile.runtimeMs,
            memoryKb: 0,
            passed: false,
          };
        }
      } catch (err) {
        return {
          verdict: 'CE',
          stdout: '',
          stderr: `Local compiler "${compiler}" not found (${(err as Error).message}). Configure Judge0 or install ${compiler}.`,
          runtimeMs: 0,
          memoryKb: 0,
          passed: false,
        };
      }
      runCmd = outFile;
      runArgs = [];
    } else if (req.language === 'JAVA') {
      const srcFile = path.join(workDir, 'Main.java');
      await fs.writeFile(srcFile, req.sourceCode, 'utf8');
      try {
        const compile = await runProcess('javac', ['-J-Xmx128m', srcFile], workDir, '', 15000);
        if (compile.exitCode !== 0) {
          return {
            verdict: 'CE',
            stdout: compile.stdout,
            stderr: compile.stderr || 'Java compilation failed',
            runtimeMs: compile.runtimeMs,
            memoryKb: 0,
            passed: false,
          };
        }
      } catch (err) {
        return {
          verdict: 'CE',
          stdout: '',
          stderr: `Local "javac" not found (${(err as Error).message}). Configure Judge0 or install JDK.`,
          runtimeMs: 0,
          memoryKb: 0,
          passed: false,
        };
      }
      runCmd = 'java';
      runArgs = ['-Xmx128m', '-cp', workDir, 'Main'];
    } else {
      return {
        verdict: 'CE',
        stdout: '',
        stderr: `Unsupported language for local runner: ${req.language}`,
        runtimeMs: 0,
        memoryKb: 0,
        passed: false,
      };
    }

    const execRes = await runProcess(runCmd, runArgs, workDir, req.stdin, req.timeLimitMs);
    if (execRes.timedOut) {
      return {
        verdict: 'TLE',
        stdout: execRes.stdout,
        stderr: 'Time Limit Exceeded',
        runtimeMs: req.timeLimitMs,
        memoryKb: 0,
        passed: false,
      };
    }

    if (execRes.exitCode !== 0) {
      return {
        verdict: 'RE',
        stdout: execRes.stdout,
        stderr: execRes.stderr || `Process exited with code ${execRes.exitCode}`,
        runtimeMs: execRes.runtimeMs,
        memoryKb: 0,
        passed: false,
      };
    }

    if (req.expectedOutput !== undefined) {
      const passed = normalizeOutput(execRes.stdout) === normalizeOutput(req.expectedOutput);
      return {
        verdict: passed ? 'ACCEPTED' : 'WA',
        stdout: execRes.stdout,
        stderr: execRes.stderr,
        runtimeMs: execRes.runtimeMs,
        memoryKb: 0,
        passed,
      };
    }

    return {
      verdict: 'ACCEPTED',
      stdout: execRes.stdout,
      stderr: execRes.stderr,
      runtimeMs: execRes.runtimeMs,
      memoryKb: 0,
      passed: true,
    };
  } finally {
    await fs.rm(workDir, { recursive: true, force: true }).catch(() => {});
  }
}
