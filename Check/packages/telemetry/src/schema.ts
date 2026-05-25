/**
 * Telemetry Schema
 *
 * Defines the canonical, role-agnostic event types captured from every
 * candidate simulation. All events share a common base envelope and are
 * stored as a time-ordered stream in PostgreSQL.
 *
 * Design principles:
 *  - Role-agnostic: the same schema captures QA, Backend, Frontend, Fullstack
 *  - Append-only: never mutate events — only append
 *  - Structured: all payloads are typed — no freeform blobs
 *  - Lightweight: optimized for high-frequency writes (file-save events)
 */

// ---------------------------------------------------------------------------
// Base Event Envelope (all events extend this)
// ---------------------------------------------------------------------------

export interface TelemetryEvent {
    id: string;                   // UUID
    sessionId: string;            // links to CandidateSession
    simulationSlug: string;       // e.g. "qa-track-v1"
    eventType: TelemetryEventType;
    timestamp: Date;              // server-assigned on ingestion
    clientTimestamp: Date;        // candidate's local clock (for latency audit)
    sequenceNumber: number;       // monotonically increasing per session
    payload: TelemetryPayload;
}

// ---------------------------------------------------------------------------
// Event Types
// ---------------------------------------------------------------------------

export type TelemetryEventType =
    | 'FILE_MODIFIED'
    | 'FILE_CREATED'
    | 'FILE_DELETED'
    | 'TERMINAL_COMMAND'
    | 'TERMINAL_OUTPUT'
    | 'TEST_RUN_STARTED'
    | 'TEST_RUN_COMPLETED'
    | 'CI_BUILD_TRIGGERED'
    | 'CI_BUILD_RESULT'
    | 'EDITOR_FOCUS_CHANGE'
    | 'EDITOR_CURSOR_MOVE'
    | 'SESSION_STARTED'
    | 'SESSION_SUBMITTED'
    | 'SESSION_TIMEOUT'
    | 'INTEGRATION_BREAK'      // API/UI breakage detected
    | 'INTEGRATION_RESTORE';   // Breakage resolved

// ---------------------------------------------------------------------------
// Payload Types (discriminated union)
// ---------------------------------------------------------------------------

export type TelemetryPayload =
    | FileModifiedPayload
    | FileCreatedPayload
    | FileDeletedPayload
    | TerminalCommandPayload
    | TerminalOutputPayload
    | TestRunStartedPayload
    | TestRunCompletedPayload
    | CiBuildResultPayload
    | EditorFocusChangePayload
    | SessionPayload
    | IntegrationEventPayload;

export interface FileModifiedPayload {
    filePath: string;            // relative to /workspace
    diffHunk: string;            // unified diff of the change
    linesAdded: number;
    linesRemoved: number;
    fileExtension: string;       // for categorization (ts, py, sql, etc.)
    saveCount: number;           // cumulative saves on this file this session
}

export interface FileCreatedPayload {
    filePath: string;
    fileExtension: string;
    initialContent?: string;     // captured for first-save analysis
}

export interface FileDeletedPayload {
    filePath: string;
}

export interface TerminalCommandPayload {
    command: string;             // raw command string
    workingDirectory: string;    // pwd at time of execution
    category: CommandCategory;   // classified by orchestrator
}

export type CommandCategory =
    | 'test_run'       // e.g. "npx playwright test"
    | 'install'        // e.g. "npm install"
    | 'git'            // e.g. "git diff"
    | 'file_inspect'   // e.g. "cat", "less", "grep"
    | 'debug'          // e.g. "node --inspect", "curl localhost"
    | 'editor'         // e.g. "vim", "nano" (if used in terminal)
    | 'system'         // e.g. "ls", "pwd", "env"
    | 'unknown';

export interface TerminalOutputPayload {
    relatedCommandSeq: number;   // sequence number of the triggering command
    output: string;              // stdout/stderr chunk
    isError: boolean;
}

export interface TestRunStartedPayload {
    testRunner: string;          // "playwright", "jest", "vitest", "pytest"
    testFilter?: string;         // --grep filter if used
    attemptNumber: number;       // how many test runs so far this session
}

export interface TestRunCompletedPayload {
    testRunner: string;
    durationMs: number;
    passed: number;
    failed: number;
    skipped: number;
    totalAssertions: number;
    failedTestNames: string[];
    isFlaky: boolean;            // re-run produced different result
    exitCode: number;
}

export interface CiBuildResultPayload {
    success: boolean;
    durationMs: number;
    failedStage?: string;
    logSummary: string;
}

export interface EditorFocusChangePayload {
    fromFile?: string;
    toFile: string;
    durationOnPreviousFileMs?: number;
}

export interface SessionPayload {
    reason?: string;
}

export interface IntegrationEventPayload {
    component: string;           // "api", "ui", "database", "test-suite"
    description: string;
    isRestored: boolean;
}

// ---------------------------------------------------------------------------
// Telemetry Session Summary (computed, not streamed)
// Stored once after session ends from deterministic metrics engine
// ---------------------------------------------------------------------------

export interface TelemetrySessionSummary {
    sessionId: string;
    totalEvents: number;
    durationMs: number;
    fileModificationTimeline: FileModificationPoint[];
    testRunAttempts: number;
    failureProgressionCurve: number[];  // failed test count at each test run
    assertionDensityChange: AssertionDeltaPoint[];
    terminalCommandBreakdown: Record<CommandCategory, number>;
    timePerPhaseMs: PhaseTimings;
    integrationBreakageEvents: number;
    integrationRestorationEvents: number;
}

export interface FileModificationPoint {
    timestamp: Date;
    filePath: string;
    linesAdded: number;
    linesRemoved: number;
}

export interface AssertionDeltaPoint {
    atTestRunAttempt: number;
    assertionCount: number;
    delta: number;
}

export interface PhaseTimings {
    debugging: number;      // ms spent in terminal-heavy activity
    coding: number;         // ms spent editing files
    testing: number;        // ms spent running tests + reviewing output
    reading: number;        // ms spent with no file/terminal activity (thinking)
}
