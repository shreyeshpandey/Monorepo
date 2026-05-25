'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';

// Monaco editor must be loaded dynamically (no SSR)
const MonacoEditor = dynamic<any>(() => import('@monaco-editor/react'), { ssr: false });

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface FileEntry {
    path: string;
    name: string;
    type: 'file' | 'dir';
    depth: number;
    language?: string;
    isModified?: boolean;
}

interface TestResult {
    name: string;
    status: 'pass' | 'fail' | 'skip' | 'running';
    durationMs?: number;
    error?: string;
}

interface TestRunSummary {
    passed: number;
    failed: number;
    total: number;
    durationMs?: number;
    isRunning: boolean;
}

type PanelTab = 'instructions' | 'terminal' | 'tests' | 'logs';

// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Mock file structure (will come from execution engine API in production)
// ---------------------------------------------------------------------------

const MOCK_FILES: FileEntry[] = [
    { path: '', name: 'qa-simulation', type: 'dir', depth: 0 },
    { path: 'api', name: 'api', type: 'dir', depth: 1 },
    { path: 'api/server.js', name: 'server.js', type: 'file', depth: 2, language: 'javascript' },
    { path: 'tests', name: 'tests', type: 'dir', depth: 1 },
    { path: 'tests/api.spec.ts', name: 'api.spec.ts', type: 'file', depth: 2, language: 'typescript' },
    { path: 'tests/ui.spec.ts', name: 'ui.spec.ts', type: 'file', depth: 2, language: 'typescript' },
    { path: 'playwright.config.ts', name: 'playwright.config.ts', type: 'file', depth: 1, language: 'typescript' },
    { path: 'package.json', name: 'package.json', type: 'file', depth: 1, language: 'json' },
    { path: 'README.md', name: 'README.md', type: 'file', depth: 1, language: 'markdown' },
];

const MOCK_FILE_CONTENTS: Record<string, string> = {
    'api/server.js': `const express = require('express');\nconst app = express();\n\napp.get('/health', (req, res) => res.json({ status: 'ok' }));\n\n// BUG: This endpoint is missing validation\napp.get('/users/:id', (req, res) => {\n  const user = db.findUser(req.params.id);\n  res.json(user);\n});\n\napp.listen(3000);`,
    'tests/api.spec.ts': `import { test, expect } from '@playwright/test';\n\ntest('health check returns 200', async ({ request }) => {\n  const response = await request.get('/health');\n  expect(response.ok()).toBeTruthy();\n});\n\ntest('missing user returns 404', async ({ request }) => {\n  const response = await request.get('/users/999');\n  // BUG: The API returns 200 with null instead of 404\n  expect(response.status()).toBe(404);\n});`,
    'tests/ui.spec.ts': `import { test, expect } from '@playwright/test';\n\ntest('homepage has title and login button', async ({ page }) => {\n  await page.goto('/');\n  await expect(page).toHaveTitle(/Check/);\n  const loginBtn = page.getByRole('button', { name: 'Log in' });\n  await expect(loginBtn).toBeVisible();\n});\n\ntest('login form shows error on invalid credentials', async ({ page }) => {\n  await page.goto('/login');\n  await page.getByLabel('Email').fill('user@example.com');\n  await page.getByLabel('Password').fill('wrongpass');\n  await page.getByRole('button', { name: 'Sign in' }).click();\n  // BUG: The error message is not displaying\n  await expect(page.locator('.error-message')).toBeVisible();\n});`,
    'playwright.config.ts': `import { defineConfig } from '@playwright/test';\n\nexport default defineConfig({\n  testDir: './tests',\n  use: {\n    baseURL: 'http://localhost:3000',\n  },\n});`,
    'package.json': `{\n  "name": "qa-simulation",\n  "scripts": {\n    "start": "node api/server.js",\n    "test": "playwright test"\n  }\n}`,
    'README.md': `# QA Engineer Simulation\n\nWelcome to your evaluation environment.\n\n## Your Task\nThe engineering team just released the v1 \`/users\` API and a new login page, but they forgot to write tests for edge cases.\nYour objective is to:\n1. Run the existing tests using \`npm test\`.\n2. In \`tests/api.spec.ts\`: Identify the bug where requesting a missing user returns 200 OK instead of 404.\n3. In \`tests/ui.spec.ts\`: Identify why the invalid credentials test fails (the error message isn't showing up).\n4. Fix the test assertions or the actual implementations if you can.`,
};

const FILE_ICONS: Record<string, string> = {
    js: '📄', ts: '📘', json: '📋', md: '📝', css: '🎨', html: '🌐',
    dir: '📁',
};

// ---------------------------------------------------------------------------
// Timer Component
// ---------------------------------------------------------------------------

function WorkspaceTimer({ limitMinutes }: { limitMinutes: number }) {
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => setElapsed((e) => e + 1), 1000);
        return () => clearInterval(interval);
    }, []);

    const remainingSeconds = limitMinutes * 60 - elapsed;
    const mins = Math.max(0, Math.floor(remainingSeconds / 60));
    const secs = Math.max(0, remainingSeconds % 60);
    const display = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const timerClass =
        remainingSeconds > 30 * 60 ? 'timer-safe' :
            remainingSeconds > 10 * 60 ? 'timer-warning' :
                'timer-critical';

    return (
        <span className={`timer ${timerClass}`}>
            ⏱ {display}
        </span>
    );
}

// ---------------------------------------------------------------------------
// Autosave Indicator
// ---------------------------------------------------------------------------

function AutosaveIndicator({ state }: { state: 'idle' | 'saving' | 'saved' }) {
    const labels = { idle: '', saving: '● Saving…', saved: '✓ Saved' };
    return (
        <span className={`autosave-indicator ${state}`}>
            {labels[state]}
        </span>
    );
}

// ---------------------------------------------------------------------------
// File Tree
// ---------------------------------------------------------------------------

function FileTree({ files, activeFile, onSelect }: {
    files: FileEntry[];
    activeFile: string;
    onSelect: (file: FileEntry) => void;
}) {
    return (
        <div className="workspace-sidebar">
            <div className="sidebar-section-header">Explorer</div>
            {files.map((f) => {
                const ext = f.name.split('.').pop() ?? '';
                const icon = f.type === 'dir' ? FILE_ICONS.dir : (FILE_ICONS[ext] ?? '📄');
                return (
                    <div
                        key={f.path || 'root'}
                        className={`file-tree-item file-tree-indent-${f.depth} ${activeFile === f.path ? 'active' : ''} ${f.type === 'dir' ? 'cursor-default' : ''}`}
                        onClick={() => f.type === 'file' && onSelect(f)}
                    >
                        <span>{icon}</span>
                        <span>{f.name}</span>
                        {f.isModified && <span style={{ color: 'var(--accent-amber)', fontSize: '8px', marginLeft: 'auto' }}>●</span>}
                    </div>
                );
            })}
        </div>
    );
}

// ---------------------------------------------------------------------------
// Test Results Panel
// ---------------------------------------------------------------------------

function TestPanel({ results, summary, onRun }: {
    results: TestResult[];
    summary: TestRunSummary;
    onRun: () => void;
}) {
    return (
        <div className="panel-content">
            <div className="test-summary-bar">
                <span className="test-count-pass">✓ {summary.passed}</span>
                <span className="test-count-fail">✗ {summary.failed}</span>
                <span className="test-count-total">/ {summary.total}</span>
                {summary.durationMs && (
                    <span style={{ color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                        {(summary.durationMs / 1000).toFixed(1)}s
                    </span>
                )}
                <button
                    className="run-tests-btn"
                    onClick={onRun}
                    disabled={summary.isRunning}
                >
                    {summary.isRunning ? '⟳ Running' : '▶ Run Tests'}
                </button>
            </div>
            <div className="test-result-list">
                {results.length === 0 ? (
                    <div style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '12px', textAlign: 'center' }}>
                        No test results yet. Run the test suite to begin.
                    </div>
                ) : (
                    results.map((r, i) => (
                        <div key={i} className={`test-result-item ${r.status}`}>
                            <span className="test-status-icon">
                                {r.status === 'pass' ? '✓' : r.status === 'fail' ? '✗' : r.status === 'skip' ? '○' : '⟳'}
                            </span>
                            <span className="test-result-name">{r.name}</span>
                            {r.durationMs && (
                                <span className="test-result-duration">{r.durationMs}ms</span>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

// ---------------------------------------------------------------------------
// Terminal Panel
// ---------------------------------------------------------------------------

function TerminalPanel({ lines, onCommand }: {
    lines: { text: string; type?: string }[];
    onCommand: (cmd: string) => void;
}) {
    const [input, setInput] = useState('');
    const [history, setHistory] = useState<string[]>([]);
    const [histIdx, setHistIdx] = useState(-1);
    const outputRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (outputRef.current) {
            outputRef.current.scrollTop = outputRef.current.scrollHeight;
        }
    }, [lines]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;
        onCommand(input.trim());
        setHistory((h) => [input.trim(), ...h].slice(0, 50));
        setHistIdx(-1);
        setInput('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowUp') {
            const idx = Math.min(histIdx + 1, history.length - 1);
            setHistIdx(idx);
            setInput(history[idx] ?? '');
            e.preventDefault();
        } else if (e.key === 'ArrowDown') {
            const idx = Math.max(histIdx - 1, -1);
            setHistIdx(idx);
            setInput(idx === -1 ? '' : history[idx]);
            e.preventDefault();
        }
    };

    return (
        <div className="panel-content">
            <div
                className="terminal-output"
                ref={outputRef}
                onClick={() => inputRef.current?.focus()}
            >
                {lines.map((line, i) => (
                    <div key={i} className={`terminal-line ${line.type ?? ''}`}>
                        {line.text}
                    </div>
                ))}
            </div>
            <form onSubmit={handleSubmit} className="terminal-input-row">
                <span className="terminal-prompt">~/workspace $</span>
                <input
                    ref={inputRef}
                    className="terminal-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    spellCheck={false}
                    autoComplete="off"
                    autoFocus
                />
            </form>
        </div>
    );
}

// ---------------------------------------------------------------------------
// Main Workspace Page
// ---------------------------------------------------------------------------

function WorkspaceContent() {
    const searchParams = useSearchParams();
    const sessionId = searchParams.get('session');

    const [activeFile, setActiveFile] = useState<FileEntry | null>(null);
    const [openTabs, setOpenTabs] = useState<FileEntry[]>([]);
    const [fileContents, setFileContents] = useState<Record<string, string>>(MOCK_FILE_CONTENTS);
    const [modifiedFiles, setModifiedFiles] = useState<Set<string>>(new Set());
    const [autosaveState, setAutosaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
    const [activePanel, setActivePanel] = useState<PanelTab>('instructions');
    const autosaveTimer = useRef<any>(null);

    const [simulationName, setSimulationName] = useState('QA Engineer Simulation — v1');
    const [timeLimitMinutes, setTimeLimitMinutes] = useState(120);

    // Initialization fetch
    useEffect(() => {
        if (!sessionId) return;
        fetch(`/api/proxy/sessions/${sessionId}`)
            .then(res => res.json())
            .then(data => {
                if (data && data.simulationTrackId) {
                    setSimulationName(data.simulationTrackId);
                }
            })
            .catch(err => console.warn('Backend unavailable, using mock session details'));
    }, [sessionId]);

    const [terminalLines, setTerminalLines] = useState<{ text: string; type?: string }[]>([
        { text: 'Welcome to Check — Skill Evaluation Platform', type: 'info' },
        { text: 'Session initialized. Simulation: qa-track-v1', type: 'dim' },
        { text: 'Run `npm test` to execute the Playwright test suite.', type: 'dim' },
        { text: '' },
    ]);

    const [testResults, setTestResults] = useState<TestResult[]>([]);
    const [testSummary, setTestSummary] = useState<TestRunSummary>({
        passed: 0, failed: 0, total: 0, isRunning: false,
    });

    // ---------------------------------------------------------------------------
    // File selection
    // ---------------------------------------------------------------------------

    const handleFileSelect = useCallback((file: FileEntry) => {
        setActiveFile(file);
        setOpenTabs((prev) => {
            if (prev.find((t) => t.path === file.path)) return prev;
            return [...prev, file];
        });
    }, []);

    const handleTabClose = (path: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setOpenTabs((prev) => prev.filter((t) => t.path !== path));
        if (activeFile?.path === path) {
            setActiveFile(openTabs.find((t) => t.path !== path) ?? null);
        }
    };

    // ---------------------------------------------------------------------------
    // Editor change → autosave
    // ---------------------------------------------------------------------------

    const handleEditorChange = useCallback((value: string | undefined) => {
        if (!activeFile || value === undefined) return;
        setFileContents((prev) => ({ ...prev, [activeFile.path]: value }));
        setModifiedFiles((prev) => new Set(prev).add(activeFile.path));
        setAutosaveState('saving');

        if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
        autosaveTimer.current = setTimeout(() => {
            // In production: POST to /api/sessions/:id/files with diff
            setModifiedFiles((prev) => { const n = new Set(prev); n.delete(activeFile.path); return n; });
            setAutosaveState('saved');
            setTimeout(() => setAutosaveState('idle'), 1500);
        }, 800);
    }, [activeFile]);

    // ---------------------------------------------------------------------------
    // Terminal commands
    // ---------------------------------------------------------------------------

    const handleCommand = useCallback((cmd: string) => {
        setTerminalLines((prev) => [...prev, { text: `$ ${cmd}`, type: 'dim' }]);

        if (cmd === 'npm test' || cmd === 'npx playwright test') {
            setActivePanel('tests');
            setTestSummary({ passed: 0, failed: 0, total: 0, isRunning: true });
            setTestResults([]);

            // Simulate test run (replace with real WebSocket stream)
            const tests = [
                '[API] GET /health returns ok status',
                '[API] GET /users returns all users',
                '[API] GET /users/:id returns 404 for missing user',
                '[API] POST /users creates a user and returns 201',
                '[UI] homepage has title and login button',
                '[UI] login form shows error on invalid credentials',
            ];

            let i = 0;
            const interval = setInterval(() => {
                if (i >= tests.length) {
                    clearInterval(interval);
                    const results: TestResult[] = tests.map((name, idx) => ({
                        name,
                        status: [0, 1, 3, 4].includes(idx) ? 'pass' : 'fail',
                        durationMs: 100 + Math.random() * 800,
                    }));
                    setTestResults(results);
                    const passed = results.filter((r) => r.status === 'pass').length;
                    const failed = results.filter((r) => r.status === 'fail').length;
                    setTestSummary({ passed, failed, total: tests.length, durationMs: 4200, isRunning: false });
                    setTerminalLines((prev) => [
                        ...prev,
                        { text: `\n  ${passed} passed, ${failed} failed (4.2s)`, type: failed > 0 ? 'error' : 'success' },
                        { text: '' },
                    ]);
                    return;
                }
                setTestResults((prev) => [...prev, { name: tests[i], status: 'running' }]);
                i++;
            }, 400);
        } else if (cmd === 'clear') {
            setTerminalLines([]);
        } else if (cmd.startsWith('npm') || cmd.startsWith('npx') || cmd.startsWith('node')) {
            setTerminalLines((prev) => [...prev, { text: `Running: ${cmd}...`, type: 'dim' }]);
        } else {
            setTerminalLines((prev) => [...prev, { text: `bash: ${cmd}: command not found`, type: 'error' }]);
        }
    }, []);

    // ---------------------------------------------------------------------------
    // Render
    // ---------------------------------------------------------------------------

    return (
        <div className="workspace-layout animate-fade-in">
            {/* Header */}
            <header className="workspace-header" style={{ background: 'linear-gradient(90deg, #0f172a, #020617)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span className="workspace-brand gradient-text" style={{ fontSize: '15px', letterSpacing: '-0.02em', fontWeight: 800 }}>↗ CHECK</span>
                <span className="workspace-simulation-title">{simulationName}</span>
                <AutosaveIndicator state={autosaveState} />
                <WorkspaceTimer limitMinutes={timeLimitMinutes} />
                <button
                    style={{
                        padding: '6px 16px',
                        background: 'linear-gradient(135deg, #10b981, #059669)',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.4)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)'; }}
                >
                    Submit
                </button>
            </header>

            {/* Sidebar */}
            <FileTree
                files={MOCK_FILES}
                activeFile={activeFile?.path ?? ''}
                onSelect={handleFileSelect}
            />

            {/* Editor */}
            <main className="workspace-editor">
                {/* Tabs */}
                <div className="editor-tabs">
                    {openTabs.map((tab) => (
                        <div
                            key={tab.path}
                            className={`editor-tab ${activeFile?.path === tab.path ? 'active' : ''} ${modifiedFiles.has(tab.path) ? 'modified' : ''}`}
                            onClick={() => setActiveFile(tab)}
                        >
                            {tab.name}
                            {modifiedFiles.has(tab.path) && <span style={{ fontSize: '8px', color: 'var(--accent-amber)' }}>●</span>}
                            <span className="tab-close" onClick={(e) => handleTabClose(tab.path, e)}>✕</span>
                        </div>
                    ))}
                </div>

                {/* Monaco Editor */}
                <div className="editor-monaco-container">
                    {activeFile ? (
                        <MonacoEditor
                            key={activeFile.path}
                            height="100%"
                            language={activeFile.language ?? 'plaintext'}
                            value={fileContents[activeFile.path] ?? '// Loading...'}
                            onChange={handleEditorChange}
                            theme="vs-dark"
                            options={{
                                fontSize: 13,
                                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                                fontLigatures: true,
                                lineHeight: 22,
                                minimap: { enabled: false },
                                scrollBeyondLastLine: false,
                                smoothScrolling: true,
                                cursorBlinking: 'smooth',
                                renderLineHighlight: 'all',
                                bracketPairColorization: { enabled: true },
                                padding: { top: 12, bottom: 12 },
                                wordWrap: 'on',
                            }}
                        />
                    ) : (
                        <div className="animate-fade-in" style={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--text-muted)',
                            gap: '16px',
                            background: 'radial-gradient(circle at center, rgba(59,130,246,0.05) 0%, transparent 50%)'
                        }}>
                            <div style={{ fontSize: '48px', filter: 'drop-shadow(0 0 20px rgba(59,130,246,0.2))' }}>📋</div>
                            <div style={{ fontSize: '15px', fontWeight: 500, color: '#94a3b8' }}>Select a file to begin editing</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-disabled)', padding: '6px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                Start with <code style={{ color: '#60a5fa', fontWeight: 600 }}>tests/api.spec.ts</code>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Right Panel */}
            <aside className="workspace-panel">
                <div className="panel-tabs">
                    {(['instructions', 'terminal', 'tests', 'logs'] as PanelTab[]).map((tab) => (
                        <div
                            key={tab}
                            className={`panel-tab ${activePanel === tab ? 'active' : ''}`}
                            onClick={() => setActivePanel(tab)}
                        >
                            {tab === 'instructions' ? '📖 Task' : tab === 'terminal' ? '⌘ Terminal' : tab === 'tests' ? '⊙ Tests' : '≡ CI Logs'}
                        </div>
                    ))}
                </div>

                {activePanel === 'instructions' && (
                    <div className="panel-content" style={{ padding: '20px', overflowY: 'auto', lineHeight: '1.6', color: 'var(--text-primary)', fontSize: '13px' }}>
                        <h2 style={{ fontSize: '18px', marginBottom: '16px', color: '#fff' }}>QA Engineer Simulation</h2>
                        <p style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>Welcome to your evaluation environment. Please read the instructions carefully before beginning.</p>

                        <h3 style={{ fontSize: '14px', color: '#60a5fa', marginBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '4px' }}>Your Objective</h3>
                        <p style={{ marginBottom: '12px' }}>The engineering team just released the v1 <code>/users</code> API and a new login page, but they forgot to write tests for edge cases.</p>

                        <ol style={{ paddingLeft: '20px', marginBottom: '20px', color: 'var(--text-secondary)' }}>
                            <li style={{ marginBottom: '8px' }}>Run the existing tests using <code>npm test</code> in the Terminal panel.</li>
                            <li style={{ marginBottom: '8px' }}><strong>API Test:</strong> Identify the bug returning <code>200 OK</code> instead of <code>404 Not Found</code>.</li>
                            <li style={{ marginBottom: '8px' }}><strong>UI Test:</strong> Identify why the invalid credentials test fails (missing error message).</li>
                            <li style={{ marginBottom: '8px' }}>Fix the test assertions in the respective test files.</li>
                            <li style={{ marginBottom: '8px' }}><strong>Optional:</strong> Fix the actual implementation in <code>api/server.js</code> if you can.</li>
                        </ol>

                        <div style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', padding: '12px', borderRadius: '8px', color: '#93c5fd' }}>
                            <strong style={{ color: '#fff' }}>💡 Tip:</strong> Your work is automatically saved. When you are finished, click the <strong>Submit</strong> button in the top right.
                        </div>
                    </div>
                )}
                {activePanel === 'terminal' && (
                    <TerminalPanel lines={terminalLines} onCommand={handleCommand} />
                )}
                {activePanel === 'tests' && (
                    <TestPanel
                        results={testResults}
                        summary={testSummary}
                        onRun={() => handleCommand('npm test')}
                    />
                )}
                {activePanel === 'logs' && (
                    <div className="panel-content">
                        <div className="terminal-output">
                            <div className="terminal-line dim">CI pipeline output will appear here.</div>
                            <div className="terminal-line dim">Run tests to see structured output.</div>
                        </div>
                    </div>
                )}
            </aside>
        </div>
    );
}

export default function WorkspacePage() {
    return (
        <Suspense fallback={<div style={{ padding: '24px', color: '#fff' }}>Loading workspace...</div>}>
            <WorkspaceContent />
        </Suspense>
    );
}
