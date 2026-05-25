import React from 'react';
import { Search, AlertCircle } from 'lucide-react';

const Bugs = () => {
  return (
    <div>
       <div className="card" style={{ marginBottom: '2rem' }}>
          <div className="card-title">AI Bug Analyzer</div>
          <div style={{ display: 'flex', gap: '1rem' }}>
             <input 
               type="text" 
               placeholder="Enter bug description (e.g. 'Login button not clicking on mobile')..." 
               style={{ flex: 1, background: 'var(--bg-primary)', border: '1px solid var(--border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
             />
             <button className="btn btn-primary">Analyze Similarity</button>
          </div>
          <p style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            We'll use embeddings to find duplicate bugs in your backlog.
          </p>
       </div>

       <div className="content-grid">
          <div className="card">
             <div className="card-title">Duplicate Detection Results</div>
             <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                <Search size={32} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                <p>Enter a description above to find similar bugs.</p>
             </div>
          </div>
          
          <div className="card">
             <div className="card-title">Active Issues</div>
             <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  { id: 'BUG-101', title: 'Header jumpy on scroll' },
                  { id: 'BUG-102', title: 'API 500 on checkout' },
                ].map(bug => (
                  <div key={bug.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.5rem', background: 'var(--bg-primary)', borderRadius: '0.5rem' }}>
                    <AlertCircle size={16} color="var(--danger)" />
                    <div style={{ fontSize: '0.875rem' }}>{bug.id}: {bug.title}</div>
                  </div>
                ))}
             </div>
          </div>
       </div>
    </div>
  );
};

export default Bugs;
