import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Workflow, 
  PlayCircle, 
  Bug, 
  BarChart3, 
  Plus,
  Settings,
  Bell
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import TestCases from './pages/TestCases';
import Automation from './pages/Automation';
import Execution from './pages/Execution';
import Bugs from './pages/Bugs';
import Insights from './pages/Insights';

const App = () => {
  const [activePage, setActivePage] = useState('dashboard');

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'test-cases', label: 'Test Cases', icon: <FileText size={20} /> },
    { id: 'automation', label: 'Automation', icon: <Workflow size={20} /> },
    { id: 'execution', label: 'Execution', icon: <PlayCircle size={20} /> },
    { id: 'bugs', label: 'Bugs', icon: <Bug size={20} /> },
    { id: 'insights', label: 'Insights', icon: <BarChart3 size={20} /> },
  ];

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard />;
      case 'test-cases': return <TestCases />;
      case 'automation': return <Automation />;
      case 'execution': return <Execution />;
      case 'bugs': return <Bugs />;
      case 'insights': return <Insights />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <Workflow size={28} />
          <span>MagicQ</span>
        </div>
        
        <nav>
          <ul className="nav-links">
            {navItems.map((item) => (
              <li key={item.id} className="nav-item">
                <a 
                  href="#" 
                  className={`nav-link ${activePage === item.id ? 'active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActivePage(item.id);
                  }}
                >
                  {item.icon}
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div style={{ marginTop: 'auto', paddingTop: '2rem' }}>
           <a href="#" className="nav-link">
             <Settings size={20} />
             Settings
           </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="header">
          <h1>{navItems.find(i => i.id === activePage)?.label}</h1>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button className="btn" style={{ background: 'transparent', color: 'var(--text-secondary)' }}>
              <Bell size={20} />
            </button>
            <div style={{ 
              width: '32px', 
              height: '32px', 
              borderRadius: '50%', 
              background: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold'
            }}>JD</div>
          </div>
        </header>

        {renderPage()}
      </main>
    </div>
  );
};

export default App;
