'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

type State = 'loading' | 'accepting' | 'ready' | 'error';

/**
 * Candidate Workspace Join Page
 *
 * Flow:
 *   1. Candidate arrives via invite link: /workspace/join?token=<plain_token>
 *   2. We POST the token to /api/invitations/accept
 *   3. On success, we POST to /api/sessions to provision the workspace
 *   4. Redirect to /workspace?session=<sessionId>
 *
 * Security: The plain token is only in the URL query param.
 * It is sent once over TLS and never stored in localStorage.
 */
function JoinWorkspaceContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [state, setState] = useState<State>('loading');
    const [error, setError] = useState<string>('');
    const [statusText, setStatusText] = useState('Verifying your invitation…');

    useEffect(() => {
        const token = searchParams.get('token');
        if (!token) {
            setState('error');
            setError('Invalid invite link — no token found.');
            return;
        }
        acceptAndProvision(token);
    }, []);

    async function acceptAndProvision(token: string) {
        try {
            setState('accepting');
            setStatusText('Verifying token…');

            // Step 1: Accept the invitation
            const acceptRes = await fetch('/api/proxy/invitations/accept', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token }),
            });

            if (!acceptRes.ok) {
                const data = await acceptRes.json();
                throw new Error(data.message ?? 'Invitation token is invalid or expired.');
            }

            const { invitationId } = await acceptRes.json();

            setStatusText('Provisioning your secure workspace…');

            // Step 2: Create the session (provisions Docker container)
            const sessionRes = await fetch('/api/proxy/sessions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ invitationId }),
            });

            if (!sessionRes.ok) {
                throw new Error('Failed to provision workspace. Please contact support.');
            }

            const { sessionId } = await sessionRes.json();

            setState('ready');
            setStatusText('Workspace ready. Redirecting…');

            setTimeout(() => {
                router.push(`/workspace?session=${sessionId}`);
            }, 800);
        } catch (err: any) {
            setState('error');
            setError(err.message ?? 'An unexpected error occurred.');
        }
    }

    return (
        <div style={{
            minHeight: '100vh',
            background: 'radial-gradient(ellipse at top, #0f172a 0%, #020617 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-sans)',
            color: 'var(--text-primary)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background Effects */}
            <div style={{ position: 'absolute', top: '-20%', left: '-10%', width: '50%', height: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)', filter: 'blur(60px)' }} />
            <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: '50%', height: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)', filter: 'blur(60px)' }} />
            <div className="animate-fade-in" style={{
                background: 'rgba(15, 23, 42, 0.6)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '24px',
                padding: '48px 56px',
                maxWidth: '460px',
                width: '100%',
                textAlign: 'center',
                boxShadow: '0 24px 64px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
                position: 'relative',
                zIndex: 10
            }}>
                <div className="gradient-text" style={{ fontSize: '32px', fontWeight: 800, marginBottom: '8px', letterSpacing: '-0.02em' }}>
                    ↗ Check
                </div>
                <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '40px', fontWeight: 500, letterSpacing: '0.02em' }}>
                    Secure Skill Evaluation Platform
                </div>

                {state === 'error' ? (
                    <>
                        <div style={{ fontSize: '32px', marginBottom: '16px' }}>⚠</div>
                        <div style={{ color: 'var(--accent-red)', fontSize: '14px', lineHeight: 1.6 }}>
                            {error}
                        </div>
                        <div style={{ marginTop: '20px', fontSize: '12px', color: 'var(--text-muted)' }}>
                            If this issue persists, contact the hiring team.
                        </div>
                    </>
                ) : (
                    <>
                        <div style={{ position: 'relative', width: '56px', height: '56px', margin: '0 auto 24px' }}>
                            <div style={{
                                width: '56px', height: '56px', border: '3px solid rgba(255,255,255,0.05)',
                                borderTopColor: state === 'ready' ? '#10b981' : '#3b82f6',
                                borderRadius: '50%',
                                animation: state === 'ready' ? 'none' : 'spin 1s cubic-bezier(0.68, -0.55, 0.265, 1.55) infinite',
                                boxShadow: state === 'ready' ? '0 0 20px rgba(16, 185, 129, 0.2)' : '0 0 20px rgba(59, 130, 246, 0.2)',
                                transition: 'all 0.3s ease'
                            }} />
                            {state === 'ready' && (
                                <div className="animate-fade-in" style={{
                                    position: 'absolute', inset: 0, display: 'flex',
                                    alignItems: 'center', justifyContent: 'center',
                                    color: '#10b981', fontSize: '24px', fontWeight: 'bold'
                                }}>✓</div>
                            )}
                        </div>

                        <div style={{ fontSize: '15px', color: '#f8fafc', fontWeight: 500, lineHeight: 1.6, textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                            {statusText}
                        </div>

                        <div style={{ marginTop: '32px', padding: '16px 20px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'left', lineHeight: 1.6 }}>
                            <div style={{ marginBottom: '8px', fontWeight: 600, color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span style={{ color: '#3b82f6' }}>⚡</span> Workspace Provisioning:
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}><div style={{ width: 4, height: 4, background: '#64748b', borderRadius: '50%' }} /> Isolated Docker container allocated</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}><div style={{ width: 4, height: 4, background: '#64748b', borderRadius: '50%' }} /> Zero shared code or local dependencies</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: 4, height: 4, background: '#64748b', borderRadius: '50%' }} /> Cloud auto-save enabled</div>
                        </div>
                    </>
                )}
            </div>

            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}

export default function WorkspaceJoinPage() {
    return (
        <Suspense fallback={<div style={{ padding: '24px', color: '#fff', textAlign: 'center' }}>Loading join portal...</div>}>
            <JoinWorkspaceContent />
        </Suspense>
    );
}
