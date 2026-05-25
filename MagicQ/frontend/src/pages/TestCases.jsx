import React from 'react';
import { Plus, Brain } from 'lucide-react';

const TestCases = () => {
  const cases = [
    { id: 1, title: 'User Login Flow', module: 'Auth', priority: 'High', status: 'Stable' },
    { id: 2, title: 'Checkout Process', module: 'E-com', priority: 'Critical', status: 'Draft' },
    { id: 3, title: 'Profile Editing', module: 'User', priority: 'Medium', status: 'Stable' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginBottom: '2rem' }}>
        <button className="btn" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
          <Brain size={18} style={{ marginRight: '0.5rem' }} />
          AI Generate
        </button>
        <button className="btn btn-primary">
          <Plus size={18} style={{ marginRight: '0.5rem' }} />
          New Test Case
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Module</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {cases.map(c => (
              <tr key={c.id}>
                <td>TC-{c.id}</td>
                <td style={{ fontWeight: 500 }}>{c.title}</td>
                <td>{c.module}</td>
                <td>
                  <span className={`badge ${c.priority === 'High' || c.priority === 'Critical' ? 'badge-danger' : 'badge-warning'}`}>
                    {c.priority}
                  </span>
                </td>
                <td>{c.status}</td>
                <td>
                  <button className="btn" style={{ background: 'transparent', color: 'var(--accent)' }}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TestCases;
