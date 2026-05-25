import React from 'react';
import { Play, RotateCcw } from 'lucide-react';

const Execution = () => {
  const results = [
    { id: 1, run: 'Regressoin_v1.0', tc: 'Login Flow', status: 'Pass', time: '1.2s', date: 'Oct 24, 14:20' },
    { id: 2, run: 'Regressoin_v1.0', tc: 'Checkout', status: 'Fail', time: '3.5s', date: 'Oct 24, 14:25' },
    { id: 3, run: 'Smoke_Test', tc: 'Profile View', status: 'Pass', time: '0.8s', date: 'Oct 24, 15:00' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem' }}>
        <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Play size={18} /> Start New Run
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
           <h3>Recent Executions</h3>
           <button className="btn" style={{ background: 'transparent' }}><RotateCcw size={16}/></button>
        </div>
        <table>
          <thead>
            <tr>
              <th>Run Name</th>
              <th>Test Case</th>
              <th>Status</th>
              <th>Duration</th>
              <th>Timestamp</th>
              <th>Logs</th>
            </tr>
          </thead>
          <tbody>
            {results.map(r => (
              <tr key={r.id}>
                <td>{r.run}</td>
                <td>{r.tc}</td>
                <td>
                  <span className={`badge ${r.status === 'Pass' ? 'badge-success' : 'badge-danger'}`}>
                    {r.status}
                  </span>
                </td>
                <td>{r.time}</td>
                <td style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{r.date}</td>
                <td>
                  <button className="btn" style={{ background: 'transparent', color: 'var(--accent)', fontSize: '0.75rem' }}>View Logs</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Execution;
