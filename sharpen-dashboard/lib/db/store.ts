import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

// ---------------------------------------------------------------------------
// Schema types
// ---------------------------------------------------------------------------

export type Execution = {
  id: string;
  timestamp: string; // ISO-8601
  status: 'passed' | 'failed' | 'partial';
  userId?: string;
};

export type TestResultRecord = {
  executionId: string;
  testName: string;
  status: string;
  duration: string;
  aiAnalysis?: {
    issue: string;
    suggestion: string;
  };
  healed?: boolean;
};

type DbShape = {
  executions: Execution[];
  testResults: TestResultRecord[];
};

// ---------------------------------------------------------------------------
// File path — stored at project root so it persists across dev restarts
// ---------------------------------------------------------------------------

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

// ---------------------------------------------------------------------------
// Read / write helpers
// ---------------------------------------------------------------------------

function readDb(): DbShape {
  try {
    if (!fs.existsSync(DB_PATH)) return { executions: [], testResults: [] };
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw) as DbShape;
  } catch {
    return { executions: [], testResults: [] };
  }
}

function writeDb(data: DbShape): void {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Persists a completed test run.
 * Returns the generated execution ID so callers can reference it.
 */
export function saveRun(
  results: Array<{ 
    name: string; 
    status: string; 
    duration: string;
    aiAnalysis?: { issue: string; suggestion: string };
    healed?: boolean;
  }>,
  userId?: string
): string {
  const db = readDb();

  const overallStatus: Execution['status'] =
    results.every((r) => r.status === 'passed')
      ? 'passed'
      : results.every((r) => r.status === 'failed')
      ? 'failed'
      : 'partial';

  const execution: Execution = {
    id: randomUUID(),
    timestamp: new Date().toISOString(),
    status: overallStatus,
    userId,
  };

  const testResultRecords: TestResultRecord[] = results.map((r) => ({
    executionId: execution.id,
    testName: r.name,
    status: r.status,
    duration: r.duration,
    aiAnalysis: r.aiAnalysis,
    healed: r.healed,
  }));

  db.executions.push(execution);
  db.testResults.push(...testResultRecords);

  writeDb(db);

  return execution.id;
}

/** Returns all past executions, newest first. Optionally filter by userId. */
export function getExecutions(userIdFilter?: string): Execution[] {
  let execs = readDb().executions.slice().reverse();
  if (userIdFilter) {
    execs = execs.filter((e) => e.userId === userIdFilter);
  }
  return execs;
}

/** Returns all test results for a given execution ID. */
export function getTestResultsForExecution(executionId: string): TestResultRecord[] {
  return readDb().testResults.filter((r) => r.executionId === executionId);
}
