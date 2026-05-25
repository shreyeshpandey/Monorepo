'use client';

import { useState, useEffect } from 'react';
import {
    RadarChart, Radar, PolarGrid, PolarAngleAxis,
    ResponsiveContainer, Tooltip
} from 'recharts';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CandidateRecord {
    id: string;
    email: string;
    simulation: string;
    submittedAt: string;
    status: 'scoring' | 'scored';
    score?: number;
    recommendation?: 'strong_hire' | 'hire' | 'no_hire' | 'insufficient_signal';
    scoreComponents?: { component: string; score: number; weight: number }[];
    aiSummary?: {
        reasoningSummary: string;
        codeClarity: string;
        architectureMaturity: string;
        stabilityAwareness: string;
        strengths: string[];
        concerns: string[];
    };
    metrics?: {
        testRunAttempts: number;
        flakinessImprovement: number;
        assertionDepth: number;
        negativeCoverage: number;
        durationMinutes: number;
    };
}

// ---------------------------------------------------------------------------
// Mock Data (Fallback when API is offline)
// ---------------------------------------------------------------------------

const MOCK_CANDIDATES: CandidateRecord[] = [
    {
        id: 'c1',
        email: 'alice@startup.io',
        simulation: 'QA Engineer — v1',
        submittedAt: '2026-03-03T08:42:00Z',
        status: 'scored',
        score: 81.5,
        recommendation: 'strong_hire',
        scoreComponents: [
            { component: 'Debugging Depth', score: 88, weight: 0.30 },
            { component: 'Assertion Quality', score: 85, weight: 0.20 },
            { component: 'Stability Engineering', score: 79, weight: 0.15 },
            { component: 'Test Architecture', score: 72, weight: 0.15 },
            { component: 'CI Awareness', score: 80, weight: 0.10 },
            { component: 'Performance Awareness', score: 65, weight: 0.10 },
        ],
        aiSummary: {
            reasoningSummary: 'Candidate demonstrated systematic, first-principles debugging. Identified the root cause of the 404 handling bug within 22 minutes without trial-and-error. Applied validation before implementing the missing endpoint.',
            codeClarity: 'Commits are focused and atomic. Error messages are user-facing and descriptive. Code follows existing patterns without over-engineering.',
            architectureMaturity: 'Added middleware-level input validation — shows awareness that ad-hoc per-route validation is a maintenance burden. This is a senior QA signal.',
            stabilityAwareness: 'Resolved flaky test by introducing a test fixture for server state rather than relying on order-dependent seeding. This is the correct approach.',
            strengths: [
                'Root cause identification without trial-and-error',
                'Proactively added edge cases beyond requirements',
                'Correct HTTP status semantics throughout',
                'Clean test structure with descriptive names',
            ],
            concerns: [
                'Did not add authentication-adjacent negative tests',
                'Performance awareness was surface-level',
            ],
        },
        metrics: {
            testRunAttempts: 7,
            flakinessImprovement: 100,
            assertionDepth: 85,
            negativeCoverage: 72,
            durationMinutes: 94,
        },
    },
    {
        id: 'c2',
        email: 'bob@agency.dev',
        simulation: 'QA Engineer — v1',
        submittedAt: '2026-03-03T10:15:00Z',
        status: 'scored',
        score: 52.3,
        recommendation: 'no_hire',
        scoreComponents: [
            { component: 'Debugging Depth', score: 55, weight: 0.30 },
            { component: 'Assertion Quality', score: 48, weight: 0.20 },
            { component: 'Stability Engineering', score: 50, weight: 0.15 },
            { component: 'Test Architecture', score: 45, weight: 0.15 },
            { component: 'CI Awareness', score: 62, weight: 0.10 },
            { component: 'Performance Awareness', score: 55, weight: 0.10 },
        ],
        metrics: {
            testRunAttempts: 14,
            flakinessImprovement: 43,
            assertionDepth: 48,
            negativeCoverage: 20,
            durationMinutes: 118,
        },
    },
    {
        id: 'c3',
        email: 'carol@fintech.com',
        simulation: 'QA Engineer — v1',
        submittedAt: '2026-03-03T12:00:00Z',
        status: 'scoring',
    },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const BADGE_CLASSES: Record<string, string> = {
    strong_hire: 'badge-strong-hire',
    hire: 'badge-hire',
    no_hire: 'badge-no-hire',
    insufficient_signal: 'badge-insufficient',
};
const BADGE_LABELS: Record<string, string> = {
    strong_hire: '✦ Strong Hire',
    hire: '✓ Hire',
    no_hire: '✗ No Hire',
    insufficient_signal: '○ Insufficient Signal',
};

function timeAgo(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    if (h > 0) return `${h}h ago`;
    return `${m}m ago`;
}

// ---------------------------------------------------------------------------
// Score Radar
// ---------------------------------------------------------------------------

function ScoreRadar({ components }: { components: { component: string; score: number }[] }) {
    return (
        <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={components} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis
                    dataKey="component"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                />
                <Radar
                    name="Score"
                    dataKey="score"
                    stroke="#60a5fa"
                    fill="url(#colorUv)"
                    fillOpacity={0.6}
                    strokeWidth={2}
                />
                <defs>
                    <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.2} />
                    </linearGradient>
                </defs>
                <Tooltip
                    formatter={(v: any) => [`${v}/100`, 'Score']}
                    contentStyle={{ fontSize: 12, background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', backdropFilter: 'blur(8px)' }}
                />
            </RadarChart>
        </ResponsiveContainer>
    );
}

// ---------------------------------------------------------------------------
// Candidate Detail Panel
// ---------------------------------------------------------------------------

function CandidateDetail({ candidateId, onBack }: { candidateId: string; onBack: () => void }) {
    const [activeTab, setActiveTab] = useState<'overview' | 'ai' | 'metrics'>('overview');
    const [candidate, setCandidate] = useState<CandidateRecord | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchReport() {
            try {
                const res = await fetch(`/api/proxy/dashboard/candidates/${candidateId}/report`);
                if (res.ok) {
                    const data = await res.json();
                    setCandidate({
                        id: data.session.id,
                        email: data.session.candidateEmail,
                        simulation: data.session.simulation || 'Unknown',
                        submittedAt: data.session.submittedAt || data.session.startedAt,
                        status: data.session.status,
                        score: data.score?.totalScore,
                        recommendation: data.score?.recommendation,
                        scoreComponents: data.score?.components?.map((c: any) => ({
                            component: c.label,
                            score: c.rawScore,
                            weight: c.weight,
                        })),
                        metrics: data.metrics ? {
                            testRunAttempts: data.metrics.testRunAttempts,
                            flakinessImprovement: data.metrics.flakinessDelta,
                            assertionDepth: data.metrics.assertionDepthScore,
                            negativeCoverage: data.metrics.negativeCaseCoverage,
                            durationMinutes: Math.round(data.metrics.totalDurationMs / 60000),
                        } : undefined,
                        aiSummary: data.ai ? {
                            reasoningSummary: data.ai.reasoningSummary,
                            codeClarity: data.ai.codeClarityAnalysis,
                            architectureMaturity: data.ai.architectureMaturity,
                            stabilityAwareness: data.ai.stabilityAwareness,
                            strengths: data.ai.strengths,
                            concerns: data.ai.concerns,
                        } : undefined,
                    });
                } else {
                    // Fallback to mock
                    setCandidate(MOCK_CANDIDATES.find(c => c.id === candidateId) || null);
                }
            } catch (err) {
                console.warn('Backend unavailable, using mock data');
                setCandidate(MOCK_CANDIDATES.find(c => c.id === candidateId) || null);
            } finally {
                setLoading(false);
            }
        }
        fetchReport();
    }, [candidateId]);

    if (loading) return <div style={{ padding: '24px' }}>Loading evaluation report...</div>;
    if (!candidate) return <div style={{ padding: '24px' }}>Candidate not found.</div>;

    return (
        <div style={{ padding: '24px', maxWidth: '900px' }}>
            {/* Back + Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                <button
                    onClick={onBack}
                    className="no-print"
                    style={{ background: 'none', border: '1px solid var(--dash-border)', borderRadius: '6px', padding: '6px 12px', fontSize: '13px', cursor: 'pointer', color: 'var(--dash-text-secondary)' }}
                >
                    ← Back
                </button>
                <div style={{ flex: 1 }}>
                    <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: 'var(--dash-text)' }} className="gradient-text">
                        {candidate.email}
                    </h2>
                    <div className="print-only" style={{ display: 'none', fontSize: '12px', color: '#666' }}>
                        Evaluation Report — Generated {new Date().toLocaleDateString()}
                    </div>
                </div>
                {candidate.recommendation && (
                    <span className={`recommendation-badge ${BADGE_CLASSES[candidate.recommendation]}`}>
                        {BADGE_LABELS[candidate.recommendation]}
                    </span>
                )}
                <span style={{ marginLeft: 'auto', fontSize: '36px', fontWeight: 800, color: '#f8fafc', textShadow: '0 0 20px rgba(255,255,255,0.2)' }}>
                    {candidate.score?.toFixed(1)}<span style={{ fontSize: '16px', fontWeight: 500, color: 'var(--dash-text-secondary)', textShadow: 'none' }}>/100</span>
                </span>
                <button
                    className="no-print"
                    onClick={() => window.print()}
                    style={{ marginLeft: '16px', background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.2))', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 16px', fontSize: '13px', cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'linear-gradient(135deg, rgba(59,130,246,0.4), rgba(139,92,246,0.4))'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.2))'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                    ↓ Export Report
                </button>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', background: 'rgba(0,0,0,0.3)', borderRadius: '10px', padding: '4px', border: '1px solid rgba(255,255,255,0.05)' }}>
                {(['overview', 'ai', 'metrics'] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={{
                            flex: 1, padding: '10px', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                            background: activeTab === tab ? 'rgba(255,255,255,0.1)' : 'transparent',
                            color: activeTab === tab ? '#fff' : 'var(--dash-text-secondary)',
                            boxShadow: activeTab === tab ? '0 2px 8px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.1)' : 'none',
                            transition: 'all 0.2s',
                        }}
                    >
                        {tab === 'overview' ? 'Score Breakdown' : tab === 'ai' ? 'AI Analysis' : 'Behavioral Metrics'}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="animate-fade-in">
                {activeTab === 'overview' && candidate.scoreComponents && (
                    <div className="dash-card">
                        <ScoreRadar components={candidate.scoreComponents} />
                        <div style={{ marginTop: '24px' }}>
                            {candidate.scoreComponents.map((c) => (
                                <div key={c.component} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px 0', borderBottom: '1px solid var(--dash-border)' }}>
                                    <div style={{ width: '180px', fontSize: '13px', color: 'var(--dash-text)', fontWeight: 500 }}>{c.component}</div>
                                    <div style={{ flex: 1, background: 'rgba(255,255,255,0.05)', borderRadius: '100px', height: '8px', overflow: 'hidden', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)' }}>
                                        <div style={{ width: `${c.score}%`, height: '100%', background: c.score >= 75 ? 'linear-gradient(90deg, #10b981, #34d399)' : c.score >= 55 ? 'linear-gradient(90deg, #3b82f6, #60a5fa)' : 'linear-gradient(90deg, #ef4444, #f87171)', borderRadius: '100px', transition: 'width 1s cubic-bezier(0.16, 1, 0.3, 1)', position: 'relative' }}>
                                            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'url(https://www.transparenttextures.com/patterns/cubes.png)', opacity: 0.1 }} />
                                        </div>
                                    </div>
                                    <div style={{ width: '40px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: 600, color: 'var(--dash-text)' }}>{c.score}</div>
                                    <div style={{ width: '50px', textAlign: 'right', fontSize: '11px', color: 'var(--dash-text-secondary)', fontWeight: 600 }}>{(c.weight * 100).toFixed(0)}%</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {activeTab === 'ai' && candidate.aiSummary && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {[
                        { label: 'Reasoning Summary', value: candidate.aiSummary.reasoningSummary },
                        { label: 'Code Clarity', value: candidate.aiSummary.codeClarity },
                        { label: 'Architecture Maturity', value: candidate.aiSummary.architectureMaturity },
                        { label: 'Stability Awareness', value: candidate.aiSummary.stabilityAwareness },
                    ].map(({ label, value }) => (
                        <div key={label} className="dash-card">
                            <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--dash-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>{label}</div>
                            <p style={{ margin: 0, fontSize: '13px', color: 'var(--dash-text)', lineHeight: 1.6 }}>{value}</p>
                        </div>
                    ))}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="dash-card">
                            <div style={{ fontSize: '11px', fontWeight: 600, color: '#34d399', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.05em' }}>✦ AI Identified Strengths</div>
                            {candidate.aiSummary.strengths.map((s, i) => (
                                <div key={i} style={{ fontSize: '13px', color: 'var(--dash-text)', padding: '6px 0', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                    <span style={{ color: '#10b981', fontWeight: 'bold' }}>✓</span> <span style={{ lineHeight: 1.5 }}>{s}</span>
                                </div>
                            ))}
                        </div>
                        <div className="dash-card">
                            <div style={{ fontSize: '11px', fontWeight: 600, color: '#f87171', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.05em' }}>⚠ Areas of Concern</div>
                            {candidate.aiSummary.concerns.map((c, i) => (
                                <div key={i} style={{ fontSize: '13px', color: 'var(--dash-text)', padding: '6px 0', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                    <span style={{ color: '#ef4444', fontWeight: 'bold' }}>△</span> <span style={{ lineHeight: 1.5 }}>{c}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--dash-text-secondary)', textAlign: 'center', padding: '8px' }}>
                        ⚠ AI analysis is qualitative only. Final score is deterministically computed from telemetry. LLM did not contribute to any numeric value.
                    </div>
                </div>
            )}

            {activeTab === 'metrics' && candidate.metrics && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    {[
                        { label: 'Test Run Attempts', value: candidate.metrics.testRunAttempts, unit: 'runs' },
                        { label: 'Flakiness Improvement', value: `${candidate.metrics.flakinessImprovement}%`, unit: '' },
                        { label: 'Assertion Depth Score', value: candidate.metrics.assertionDepth, unit: '/100' },
                        { label: 'Negative Coverage', value: `${candidate.metrics.negativeCoverage}%`, unit: '' },
                        { label: 'Session Duration', value: candidate.metrics.durationMinutes, unit: 'mins' },
                    ].map(({ label, value, unit }) => (
                        <div key={label} className="dash-card" style={{ textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '2px', background: 'linear-gradient(90deg, transparent, rgba(96, 165, 250, 0.5), transparent)' }} />
                            <div style={{ fontSize: '32px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)', textShadow: '0 0 15px rgba(255,255,255,0.1)' }}>
                                {value}<span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--dash-text-secondary)', textShadow: 'none', marginLeft: '4px' }}>{unit}</span>
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--dash-text-secondary)', marginTop: '8px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// ---------------------------------------------------------------------------
// Main Dashboard Page
// ---------------------------------------------------------------------------

export default function DashboardPage() {
    const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
    const [candidates, setCandidates] = useState<CandidateRecord[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchCandidates() {
            try {
                // Use a dummy company ID until auth context is added
                const res = await fetch('/api/proxy/dashboard/candidates?companyId=demo-company-id');
                if (res.ok) {
                    const data = await res.json();
                    setCandidates(data.map((s: any) => ({
                        id: s.sessionId,
                        email: s.candidateEmail,
                        simulation: s.simulation || 'Unknown Simulation',
                        submittedAt: s.submittedAt || new Date().toISOString(),
                        status: s.status,
                        score: s.totalScore,
                        recommendation: s.recommendation,
                    })));
                } else {
                    setCandidates(MOCK_CANDIDATES);
                }
            } catch (err) {
                console.warn('Backend unavailable, using mock data for dashboard');
                setCandidates(MOCK_CANDIDATES);
            } finally {
                setLoading(false);
            }
        }
        fetchCandidates();
    }, []);

    if (selectedCandidateId) {
        return (
            <div className="dashboard-layout">
                <CandidateDetail candidateId={selectedCandidateId} onBack={() => setSelectedCandidateId(null)} />
            </div>
        );
    }

    return (
        <div className="dashboard-layout">
            <div style={{ padding: '24px', maxWidth: '1100px' }}>
                {/* Header */}
                <div className="animate-fade-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
                    <div>
                        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }} className="gradient-text">
                            Platform Intelligence
                        </h1>
                        <p style={{ margin: '8px 0 0', fontSize: '14px', color: 'var(--dash-text-secondary)' }}>
                            QA Engineer Track — Real-time Evaluation Pipeline
                        </p>
                    </div>
                    <button style={{
                        padding: '10px 20px', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: '#fff',
                        border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
                        boxShadow: '0 4px 14px rgba(59, 130, 246, 0.4)', transition: 'transform 0.2s, box-shadow 0.2s',
                    }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(59, 130, 246, 0.6)'; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(59, 130, 246, 0.4)'; }}
                    >
                        + Create Invite
                    </button>
                </div>

                {/* Candidate Table */}
                <div className="dash-card animate-fade-in" style={{ padding: 0, overflow: 'hidden', animationDelay: '0.1s' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                                {['Candidate', 'Simulation', 'Submitted', 'Score', 'Recommendation', ''].map((h) => (
                                    <th key={h} style={{ padding: '16px 20px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--dash-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid var(--dash-border)' }}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={6} style={{ padding: '20px', textAlign: 'center' }}>Loading candidates...</td></tr>
                            ) : candidates.length === 0 ? (
                                <tr><td colSpan={6} style={{ padding: '20px', textAlign: 'center' }}>No candidates found.</td></tr>
                            ) : candidates.map((c, i) => (
                                <tr key={c.id} className="animate-fade-in" style={{ borderBottom: '1px solid var(--dash-border)', transition: 'background 0.2s, transform 0.2s', animationDelay: `${0.1 + i * 0.05}s`, opacity: 0, animationFillMode: 'forwards' }}
                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                                >
                                    <td style={{ padding: '16px 20px', fontSize: '14px', color: '#fff', fontWeight: 500 }}>
                                        {c.email}
                                    </td>
                                    <td style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--dash-text-secondary)' }}>
                                        {c.simulation}
                                    </td>
                                    <td style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--dash-text-secondary)' }}>
                                        {c.status === 'scoring' ? <span style={{ color: '#60a5fa', display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: '#60a5fa', animation: 'timer-pulse 1s infinite' }} /> Scoring…</span> : timeAgo(c.submittedAt)}
                                    </td>
                                    <td style={{ padding: '16px 20px', fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700, color: '#fff' }}>
                                        {c.score != null ? c.score.toFixed(1) : '—'}
                                    </td>
                                    <td style={{ padding: '14px 16px' }}>
                                        {c.recommendation ? (
                                            <span className={`recommendation-badge ${BADGE_CLASSES[c.recommendation]}`}>
                                                {BADGE_LABELS[c.recommendation]}
                                            </span>
                                        ) : (
                                            <span style={{ fontSize: '12px', color: 'var(--dash-text-secondary)' }}>—</span>
                                        )}
                                    </td>
                                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                                        {c.status === 'scored' && (
                                            <button
                                                onClick={() => setSelectedCandidateId(c.id)}
                                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '6px 14px', fontSize: '12px', cursor: 'pointer', color: '#fff', fontWeight: 600, transition: 'background 0.2s' }}
                                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
                                                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                                            >
                                                View Report →
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
