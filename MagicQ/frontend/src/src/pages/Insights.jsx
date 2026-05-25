import React from 'react';
import { TrendingUp, ShieldCheck, Zap } from 'lucide-react';

const Insights = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
       <div className="card" style={{ borderLeft: '4px solid var(--accent)' }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
             <Zap color="var(--accent)" />
             <div>
                <div className="card-title" style={{ marginBottom: '0.5rem' }}>Release Prediction</div>
                <p>Based on current pass rates (94%) and bug count (8), the release is categorized as <strong style={{ color: 'var(--success)' }}>LOW RISK</strong>.</p>
             </div>
          </div>
       </div>

       <div className="dashboard-grid">
          <div className="card">
             <div className="card-title">Reliability Index</div>
             <div style={{ fontSize: '2rem', fontWeight: 700 }}>0.92</div>
             <TrendingUp color="var(--success)" size={16} /> <span style={{ color: 'var(--success)', fontSize: '0.875rem' }}>+5% from last week</span>
          </div>
          <div className="card">
             <div className="card-title">Test Coverage</div>
             <div style={{ fontSize: '2rem', fontWeight: 700 }}>88%</div>
             <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Target: 90%</span>
          </div>
          <div className="card">
             <div className="card-title">Auto Conversion</div>
             <div style={{ fontSize: '2rem', fontWeight: 700 }}>65%</div>
             <ShieldCheck color="var(--accent)" size={16} /> <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Tests automated</span>
          </div>
       </div>
    </div>
  );
};

export default Insights;
