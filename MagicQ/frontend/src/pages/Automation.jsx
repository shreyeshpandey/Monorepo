import React from 'react';
import { Workflow, Play } from 'lucide-react';

const Automation = () => {
  return (
    <div style={{ height: '70vh', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
       <div className="card" style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed' }}>
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
            <Workflow size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <h3>Flow Designer</h3>
            <p>Select a test case to build or view its automation flow graph.</p>
          </div>
          
          <div style={{ position: 'absolute', top: '1rem', left: '1rem', display: 'flex', gap: '1rem' }}>
             <select style={{ background: 'var(--bg-primary)', color: 'white', border: '1px solid var(--border)', padding: '0.5rem', borderRadius: '4px' }}>
                <option>Select Test Case...</option>
                <option>User Login Flow</option>
             </select>
             <button className="btn btn-primary">Generate Graph</button>
          </div>

          <div style={{ position: 'absolute', bottom: '1rem', right: '1rem' }}>
             <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <Play size={16} /> Deploy to Engine
             </button>
          </div>
       </div>
    </div>
  );
};

export default Automation;
