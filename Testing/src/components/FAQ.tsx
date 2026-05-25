'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';

const FAQS = [
  {
    question: "How long does a free bug audit take?",
    answer: "Typically, we deliver the audit report within 24-48 hours. We focus on critical user flows to give you the most value in the shortest time."
  },
  {
    question: "Do you support mobile app testing?",
    answer: "Yes, we specialize in both iOS and Android testing, including native, hybrid, and cross-platform apps (React Native, Flutter)."
  },
  {
    question: "Which automation tools do you use?",
    answer: "We primarily use Playwright and Cypress for web, and Appium or Maestro for mobile. We choose the tool that best fits your existing stack."
  },
  {
    question: "How do you integrate with our team?",
    answer: "We join your Slack or Discord, and we can push bug reports directly into your Jira, Trello, or GitHub Issues workflow."
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {FAQS.map((faq, i) => (
        <div key={i} className="border border-white/5 rounded-2xl bg-zinc-900/30 overflow-hidden">
          <button 
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
            className="w-full p-6 flex justify-between items-center text-left hover:bg-white/5 transition-colors"
          >
            <span className="font-semibold text-zinc-200">{faq.question}</span>
            {openIndex === i ? <Minus size={20} className="text-violet-500" /> : <Plus size={20} className="text-zinc-500" />}
          </button>
          
          <AnimatePresence>
            {openIndex === i && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="p-6 pt-0 text-zinc-400 text-sm leading-relaxed">
                  {faq.answer}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
