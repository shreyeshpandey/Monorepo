'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, XCircle, ChevronDown, ChevronUp, Image as ImageIcon } from 'lucide-react';

const BUGS = [
  {
    id: 'BF-101',
    title: 'Checkout button unresponsive on mobile Safari',
    severity: 'Critical',
    status: 'Open',
    type: 'UI/UX',
    description: 'When a user attempts to click the "Complete Purchase" button on iPhone 13/14, the button remains unresponsive despite having items in the cart.',
    steps: ['Add item to cart', 'Navigate to checkout', 'Click "Complete Purchase"'],
  },
  {
    id: 'BF-102',
    title: 'API Timeout during high-concurrency login',
    severity: 'Major',
    status: 'In Progress',
    type: 'Backend',
    description: 'Auth service fails to handle >50 concurrent login requests, resulting in 504 Gateway Timeout errors.',
    steps: ['Simulate 100 concurrent logins', 'Observe response times', 'Check server logs'],
  },
  {
    id: 'BF-103',
    title: 'Misaligned navigation menu on tablet view',
    severity: 'Minor',
    status: 'Resolved',
    type: 'Visual',
    description: 'The hamburger menu icon overlaps with the logo when viewed on iPad Mini in portrait mode.',
    steps: ['Open app on tablet', 'Check header alignment'],
  }
];

export default function BugReport() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'Critical': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'Major': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'Minor': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      default: return 'text-zinc-500 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  return (
    <div className="bg-zinc-900/80 border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="p-6 border-b border-white/10 bg-white/5 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center font-bold text-xs">BF</div>
          <span className="font-bold text-zinc-300">Bug Tracker Preview</span>
        </div>
        <div className="flex gap-2">
          <div className="w-2 h-2 rounded-full bg-red-500" />
          <div className="w-2 h-2 rounded-full bg-yellow-500" />
          <div className="w-2 h-2 rounded-full bg-green-500" />
        </div>
      </div>

      {/* List */}
      <div className="divide-y divide-white/5">
        {BUGS.map((bug) => (
          <div key={bug.id} className="group">
            <button 
              onClick={() => setExpandedId(expandedId === bug.id ? null : bug.id)}
              className="w-full p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/5 transition-colors text-left"
            >
              <div className="flex items-center gap-4 flex-1">
                <span className="text-xs font-mono text-zinc-500">{bug.id}</span>
                <span className="font-semibold text-zinc-200">{bug.title}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold border ${getSeverityColor(bug.severity)}`}>
                  {bug.severity}
                </span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest">{bug.type}</span>
                {expandedId === bug.id ? <ChevronUp size={16} className="text-zinc-500" /> : <ChevronDown size={16} className="text-zinc-500" />}
              </div>
            </button>

            <AnimatePresence>
              {expandedId === bug.id && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden bg-zinc-950/50"
                >
                  <div className="p-8 space-y-6">
                    <div>
                      <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Description</h4>
                      <p className="text-sm text-zinc-400">{bug.description}</p>
                    </div>
                    <div className="grid md:grid-cols-2 gap-8">
                      <div>
                        <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">Steps to Reproduce</h4>
                        <ul className="space-y-2">
                          {bug.steps.map((step, i) => (
                            <li key={i} className="text-xs text-zinc-400 flex gap-2">
                              <span className="text-violet-500">{i + 1}.</span> {step}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-4 bg-zinc-900 rounded-xl border border-white/5 flex flex-col items-center justify-center gap-2">
                        <ImageIcon className="text-zinc-600" size={32} />
                        <span className="text-[10px] text-zinc-600 font-bold uppercase">Click to view screenshot</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
