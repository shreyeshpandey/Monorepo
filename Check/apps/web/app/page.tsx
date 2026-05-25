'use client';

import Link from 'next/link';

export default function HomePage() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at top, #0f172a, #020617), var(--bg-base)',
      color: 'var(--text-primary)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '48px',
      fontFamily: 'var(--font-sans)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background ambient glow */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '600px',
        height: '400px',
        background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 60%)',
        filter: 'blur(60px)',
        zIndex: 0,
        pointerEvents: 'none'
      }}></div>

      <div className="animate-fade-in" style={{ textAlign: 'center', zIndex: 1 }}>
        <div style={{
          display: 'inline-block',
          fontSize: '11px',
          letterSpacing: '0.25em',
          color: '#38bdf8',
          textTransform: 'uppercase',
          fontWeight: 700,
          marginBottom: '24px',
          background: 'rgba(56, 189, 248, 0.1)',
          padding: '6px 16px',
          borderRadius: '999px',
          border: '1px solid rgba(56, 189, 248, 0.2)'
        }}>
          Invite-Only Platform
        </div>
        <h1 className="gradient-text" style={{
          fontSize: '64px',
          fontWeight: 800,
          margin: '0 0 16px',
          letterSpacing: '-0.03em',
          filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.5))'
        }}>
          ↗ CHECK
        </h1>
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '18px',
          lineHeight: 1.6,
          maxWidth: '520px',
          margin: '0 auto',
          fontWeight: 400
        }}>
          Skill identity infrastructure for elite engineering teams.<br />
          Not a coding test. A behavioral signal layer.
        </p>
      </div>

      <div className="animate-fade-in" style={{ display: 'flex', gap: '20px', zIndex: 1, animationDelay: '0.1s', animationFillMode: 'both' }}>
        <Link href="/workspace/join" style={{
          padding: '16px 32px',
          background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
          boxShadow: '0 8px 32px rgba(59, 130, 246, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.2)',
          color: '#fff',
          textDecoration: 'none',
          borderRadius: '12px',
          fontSize: '15px',
          fontWeight: 600,
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          border: '1px solid rgba(255,255,255,0.1)'
        }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 12px 40px rgba(59, 130, 246, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.3)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 8px 32px rgba(59, 130, 246, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.2)';
          }}>
          Enter Candidate Workspace →
        </Link>
        <Link href="/dashboard" style={{
          padding: '16px 32px',
          background: 'rgba(30, 41, 59, 0.5)',
          backdropFilter: 'blur(12px)',
          color: 'var(--text-primary)',
          textDecoration: 'none',
          borderRadius: '12px',
          fontSize: '15px',
          fontWeight: 600,
          border: '1px solid rgba(255,255,255,0.1)',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(30, 41, 59, 0.8)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(30, 41, 59, 0.5)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}>
          Go to Company Dashboard →
        </Link>
      </div>

      <div className="animate-fade-in" style={{
        marginTop: '64px',
        display: 'flex',
        gap: '40px',
        color: 'var(--text-muted)',
        fontSize: '13px',
        fontWeight: 500,
        zIndex: 1,
        animationDelay: '0.2s',
        animationFillMode: 'both'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#10b981' }}>✓</span> Secure Isolation
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#10b981' }}>✓</span> Real-world Codebases
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#10b981' }}>✓</span> Deterministic Grading
        </div>
      </div>
    </div>
  );
}
