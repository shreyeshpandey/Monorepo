'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, CheckCircle2, Loader2 } from 'lucide-react';

export default function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setStatus('success');
    setFormData({ name: '', email: '', message: '' });
    
    // Reset success state after 5 seconds
    setTimeout(() => setStatus('idle'), 5000);
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <AnimatePresence mode="wait">
        {status === 'success' ? (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-12 text-center bg-violet-500/10 border border-violet-500/20 rounded-[32px]"
          >
            <div className="w-16 h-16 bg-violet-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={32} className="text-white" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Message Received!</h3>
            <p className="text-zinc-400">We'll get back to you within 24 hours to schedule your audit.</p>
          </motion.div>
        ) : (
          <motion.form 
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-zinc-400 ml-1">Name</label>
                <input 
                  required
                  type="text"
                  placeholder="John Doe"
                  className="w-full px-6 py-4 bg-zinc-900 border border-white/5 rounded-2xl focus:border-violet-500/50 focus:outline-none transition-colors"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-zinc-400 ml-1">Email</label>
                <input 
                  required
                  type="email"
                  placeholder="john@startup.com"
                  className="w-full px-6 py-4 bg-zinc-900 border border-white/5 rounded-2xl focus:border-violet-500/50 focus:outline-none transition-colors"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-zinc-400 ml-1">Message</label>
              <textarea 
                required
                rows={4}
                placeholder="Tell us about your app and what you're looking for..."
                className="w-full px-6 py-4 bg-zinc-900 border border-white/5 rounded-2xl focus:border-violet-500/50 focus:outline-none transition-colors resize-none"
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
              />
            </div>
            <button 
              disabled={status === 'submitting'}
              type="submit" 
              className="w-full btn-primary py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {status === 'submitting' ? (
                <>
                  <Loader2 className="animate-spin" size={20} /> Sending...
                </>
              ) : (
                <>
                  Send Message <Send size={20} />
                </>
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
