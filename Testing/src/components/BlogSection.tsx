'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BookOpen } from 'lucide-react';

const POSTS = [
  {
    category: "Case Study",
    title: "How we found 50+ critical bugs for a Fintech startup before launch",
    excerpt: "A deep dive into our thorough security and functional audit that saved a Series A startup from a disastrous release.",
    date: "March 24, 2026",
    readTime: "6 min read"
  },
  {
    category: "Automation",
    title: "Playwright vs Cypress: Which one is right for your SaaS?",
    excerpt: "We compare the top two automation frameworks based on performance, developer experience, and mobile support.",
    date: "March 18, 2026",
    readTime: "8 min read"
  },
  {
    category: "Insight",
    title: "The high cost of 'Developer-Only' testing",
    excerpt: "Why relying solely on unit tests and developer QA is costing you more in the long run and how to fix it.",
    date: "March 12, 2026",
    readTime: "5 min read"
  }
];

export default function BlogSection() {
  return (
    <div className="grid md:grid-cols-3 gap-8">
      {POSTS.map((post, i) => (
        <motion.div 
          key={i}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: i * 0.1 }}
          className="group cursor-pointer"
        >
          <div className="p-8 bg-zinc-900/50 border border-white/5 rounded-[32px] h-full flex flex-col hover:border-violet-500/30 transition-all duration-300">
            <div className="flex justify-between items-start mb-6">
              <span className="px-3 py-1 bg-violet-500/10 border border-violet-500/20 rounded-full text-[10px] font-bold uppercase text-violet-500 tracking-wider">
                {post.category}
              </span>
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-violet-500 group-hover:text-white transition-colors">
                <ArrowUpRight size={16} />
              </div>
            </div>
            
            <h3 className="text-xl font-bold mb-4 group-hover:text-violet-400 transition-colors">
              {post.title}
            </h3>
            
            <p className="text-zinc-400 text-sm mb-8 flex-1 leading-relaxed">
              {post.excerpt}
            </p>
            
            <div className="flex items-center gap-4 pt-6 border-t border-white/5 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              <div className="flex items-center gap-1.5">
                <BookOpen size={12} />
                {post.readTime}
              </div>
              <div className="w-1 h-1 rounded-full bg-zinc-800" />
              {post.date}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
