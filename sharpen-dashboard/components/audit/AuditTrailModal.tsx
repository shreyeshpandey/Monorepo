import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  History, 
  User, 
  Cpu, 
  ShieldCheck, 
  Zap, 
  Play, 
  FileText,
  Clock
} from 'lucide-react';

import { AuditTrailList, AuditEvent } from './AuditTrailList';

interface AuditTrailModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuditTrailModal: React.FC<AuditTrailModalProps> = ({ isOpen, onClose }) => {
  const [logs, setLogs] = useState<AuditEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/audit/logs')
        .then(res => res.json())
        .then(data => {
          if (data.success) setLogs(data.logs);
          setIsLoading(false);
        });
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-end p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-xl"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="relative w-full max-w-xl h-full bg-[#0a0c14] border-l border-white/10 shadow-2xl flex flex-col"
          >
            <header className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-slate-400">
                  <History size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-white italic">Sovereign Audit Trail</h2>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Non-Repudiation Event Stream</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-white/5 text-slate-500 hover:text-white transition-all"
              >
                <X size={20} />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-8 theme-scrollbar">
               <AuditTrailList logs={logs} isLoading={isLoading} layout="compact" />
            </div>

            <footer className="p-8 border-t border-white/5 bg-white/[0.02]">
              <p className="text-[9px] font-medium text-slate-600 text-center uppercase tracking-widest">
                All events are cryptographically hashed for regulatory compliance.
              </p>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
