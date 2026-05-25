import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { AlertTriangle, CheckCircle, Clock, Bug } from 'lucide-react';

const data = [
  { name: 'Mon', pass: 40, fail: 5 },
  { name: 'Tue', pass: 30, fail: 2 },
  { name: 'Wed', pass: 50, fail: 8 },
  { name: 'Thu', pass: 45, fail: 3 },
  { name: 'Fri', pass: 60, fail: 1 },
];

const Dashboard = () => {
  return (
    <div>
      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-label">Release Risk Score</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>15%</div>
          <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Low Risk
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Test Cases</div>
          <div className="stat-value">124</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg. Pass Rate</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>94.2%</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Open Bugs</div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>8</div>
        </div>
      </div>

      <div className="content-grid">
        <div className="card">
          <div className="card-title">Execution Trends</div>
          <div style={{ h: '300px', width: '100%' }}>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" />
                <YAxis stroke="var(--text-secondary)" />
                <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                />
                <Bar dataKey="pass" fill="var(--success)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="fail" fill="var(--danger)" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Recent Activity</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              { text: 'Auth tests passed', time: '2m ago', icon: <CheckCircle size={16} color="var(--success)"/> },
              { text: 'New bug detected', time: '15m ago', icon: <Bug size={16} color="var(--danger)"/> },
              { text: 'Release predictor updated', time: '1h ago', icon: <Clock size={16} color="var(--accent)"/> },
            ].map((activity, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                {activity.icon}
                <div>
                  <div style={{ fontSize: '0.9rem' }}>{activity.text}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{activity.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
