import path from 'path';
import fs from 'fs';
import { spawn } from 'child_process';
import { LogEntry, TestResult as ExecutionResult } from '../types/run';
import { patchService } from './patchService';

const DEFAULT_TIMEOUT = 60000; // 60 seconds

/**
 * Parses a single line of Playwright output into a structured LogEntry.
 */
function parseLogLine(line: string): LogEntry {
  const timestamp = new Date().toISOString();
  const trimmed = line.trim();

  if (trimmed.includes('✓') || /passed/i.test(trimmed)) {
    return { type: 'success', message: trimmed, timestamp };
  }
  if (trimmed.includes('✘') || /failed/i.test(trimmed) || trimmed.includes('Error:')) {
    return { type: 'error', message: trimmed, timestamp };
  }
  if (trimmed.includes('›') || (trimmed.startsWith('[') && trimmed.includes(']'))) {
    return { type: 'start', message: trimmed, timestamp };
  }
  if (line.startsWith('    ') || line.startsWith('\t')) {
    return { type: 'step', message: trimmed, timestamp };
  }
  return { type: 'info', message: trimmed, timestamp };
}

/**
 * Executes a list of mapped Playwright scripts and streams structured output.
 */
export async function executeScripts(
  mappedScripts: any[], 
  repoPath: string,
  onLog?: (testName: string, message: string, type?: LogEntry['type']) => void,
  timeoutMs: number = DEFAULT_TIMEOUT
): Promise<ExecutionResult[]> {
  const results: ExecutionResult[] = [];
  const absoluteRepoPath = path.resolve(process.cwd(), repoPath);

  for (const scriptInfo of mappedScripts) {
    const { testCaseId, testName, script, isFlaky, priority, healingPatch } = scriptInfo;
    const structuredLogs: LogEntry[] = [];
    
    let maxRetries = healingPatch ? 1 : (isFlaky ? 3 : (priority === 'high' ? 2 : 1));

    let currentAttempt = 0;
    let finalStatus: 'passed' | 'failed' | 'recovered' = 'failed';
    let lastError: string | undefined = undefined;

    const startTime = Date.now();
    while (currentAttempt < maxRetries) {
      currentAttempt++;
      let timedOut = false;
      
      const attemptLabel = currentAttempt > 1 ? ` (Retry Attempt ${currentAttempt})` : "";
      const startMsg = `🚀 Starting execution for ${testName}${attemptLabel}...`;
      
      onLog?.(testName, startMsg, 'info');
      structuredLogs.push({ type: 'info', message: startMsg, timestamp: new Date().toISOString() });

      const command = 'npx';
      const args = ['playwright', 'test', script.path];

      if (healingPatch && currentAttempt === 1) {
        onLog?.(testName, `🧠 Applying AI patch to source file...`, 'info');
        const patched = await patchService.applyPatch(repoPath, script.path, healingPatch);
        if (patched) {
          onLog?.(testName, `✅ File successfully modified. Executing healed script.`, 'success');
        } else {
          onLog?.(testName, `⚠️ File patch failed. Falling back to runtime env injection.`, 'error');
        }
      }

      const childProcess = spawn(command, args, {
        cwd: absoluteRepoPath,
        shell: true,
        env: { 
          ...process.env, 
          CI: 'true',
          CORTEX_HEAL_PATCH: healingPatch ? JSON.stringify(healingPatch) : undefined
        }
      });

      const timer = setTimeout(() => {
        timedOut = true;
        childProcess.kill('SIGKILL');
      }, timeoutMs);

      const attemptPassed = await new Promise<boolean>((resolve) => {
        const processLine = (line: string) => {
          if (!line.trim()) return;
          const entry = parseLogLine(line);
          structuredLogs.push(entry);
          onLog?.(testName, entry.message, entry.type);
        };

        childProcess.stdout.on('data', (data) => {
          const chunk = data.toString();
          const lines = chunk.split('\n');
          lines.forEach(processLine);
        });

        childProcess.stderr.on('data', (data) => {
          const chunk = data.toString();
          const lines = chunk.split('\n');
          lines.forEach((line: string) => {
            if (!line.trim()) return;
            const entry: LogEntry = { type: 'error', message: line.trim(), timestamp: new Date().toISOString() };
            structuredLogs.push(entry);
            onLog?.(testName, entry.message, entry.type);
          });
        });

        childProcess.on('close', (code) => {
          clearTimeout(timer);
          const success = (code === 0 && !timedOut);
          
          let finalMsg = success ? `✅ Attempt ${currentAttempt} passed` : `❌ Attempt ${currentAttempt} failed`;
          if (timedOut) finalMsg = `⚠️ Timeout exceeded in attempt ${currentAttempt}`;
          
          const type = success ? 'success' : 'error';
          onLog?.(testName, finalMsg, type);
          structuredLogs.push({ type, message: finalMsg, timestamp: new Date().toISOString() });

          if (timedOut) lastError = "Timeout exceeded";
          resolve(success);
        });
      });

      if (attemptPassed) {
        finalStatus = currentAttempt > 1 ? 'recovered' : 'passed';
        break;
      }
    }
    const duration = ((Date.now() - startTime) / 1000).toFixed(1) + 's';

    // Post-execution: Find screenshot artifact
    let screenshotPath: string | undefined = undefined;
    const testResultsDir = path.join(absoluteRepoPath, 'test-results');
    if (fs.existsSync(testResultsDir)) {
      // Find the most recent PNG in a folder matching the test file base name
      const potentialDirs = fs.readdirSync(testResultsDir)
        .filter(d => d.includes(path.basename(script.path, '.spec.js')))
        .map(d => path.join(testResultsDir, d));
      
      for (const dir of potentialDirs) {
        if (fs.existsSync(dir)) {
          const files = fs.readdirSync(dir).filter(f => f.endsWith('.png'));
          if (files.length > 0) {
            // Take the latest one
            screenshotPath = path.join(dir, files[files.length - 1]);
            break;
          }
        }
      }
    }

    results.push({
      id: testCaseId,
      name: testName,
      status: finalStatus,
      duration,
      logs: structuredLogs,
      error: lastError,
      isFlaky: !!isFlaky,
      screenshotPath // Internal field for run-service orchestration
    } as any);
  }

  return results;
}
