'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  AlertTriangle, 
  Clock, 
  UserMinus, 
  Search, 
  Calendar, 
  Cpu, 
  CheckCircle, 
  Mail, 
  Globe, 
  MessageCircle,
  Zap,
  Smartphone,
  MessageSquare
} from 'lucide-react';
import BugReport from '@/components/BugReport';
import ContactForm from '@/components/ContactForm';
import TrustBar from '@/components/TrustBar';
import FAQ from '@/components/FAQ';
import BlogSection from '@/components/BlogSection';

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 py-5 bg-[#0a0a0c]/80 backdrop-blur-xl border-b border-white/10">
        <div className="container mx-auto px-6 flex justify-between items-center">
          <a href="#" className="text-2xl font-bold font-outfit text-white">
            BugFree<span className="text-violet-500">QA</span>
          </a>
          <a href="#audit" className="btn-primary px-6 py-2.5 rounded-xl font-semibold hidden md:block">
            Get Free Audit
          </a>
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section className="pt-32 pb-20 md:pt-48 md:pb-32">
          <div className="container mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
            <motion.div {...fadeIn}>
              <h1 className="text-5xl md:text-7xl font-bold font-outfit leading-tight mb-6 text-gradient">
                We help startups ship bug-free web & mobile apps
              </h1>
              <p className="text-xl text-zinc-400 mb-10 max-w-lg">
                Structured QA and automation to catch issues before your users do. Release with confidence every single time.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="#audit" className="btn-primary px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2">
                  Get Free Bug Audit <ArrowRight size={20} />
                </a>
                <a href="#contact" className="btn-secondary px-8 py-4 rounded-xl font-bold flex items-center justify-center">
                  Book a Call
                </a>
              </div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                <Image 
                  src="/hero-visual.png" 
                  alt="QA Visualization" 
                  width={800} 
                  height={600} 
                  className="w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0c] via-transparent to-transparent opacity-60" />
              </div>
            </motion.div>
          </div>
        </section>

        <TrustBar />

        {/* Problem Section */}
        <section className="py-24 bg-zinc-900/30">
          <div className="container mx-auto px-6">
            <motion.div {...fadeIn} className="text-center mb-16">
              <h2 className="text-4xl font-bold font-outfit mb-4">Stop losing users to preventable bugs</h2>
              <p className="text-zinc-400 max-w-2xl mx-auto">Shipping fast shouldn't mean shipping broken. We solve the common QA bottlenecks that slow down growth.</p>
            </motion.div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: <AlertTriangle className="text-red-500" />, title: "Bugs in Production", text: "Critical issues reaching your users, hurting your brand and conversion rates." },
                { icon: <Clock className="text-red-500" />, title: "Release Chaos", text: "Last-minute firefighting and delayed launches due to unexpected regressions." },
                { icon: <UserMinus className="text-red-500" />, title: "No QA Process", text: "Developers testing their own code leads to missed edge cases and bias." }
              ].map((item, i) => (
                <motion.div 
                  key={i} 
                  {...fadeIn} 
                  transition={{ delay: i * 0.1 }}
                  className="p-10 bg-zinc-900/50 border border-white/5 rounded-3xl hover:border-violet-500/50 transition-colors"
                >
                  <div className="mb-6">{item.icon}</div>
                  <h3 className="text-xl font-bold mb-3 text-red-500">{item.title}</h3>
                  <p className="text-zinc-400">{item.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section id="services" className="py-24">
          <div className="container mx-auto px-6">
            <motion.div {...fadeIn} className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold font-outfit mb-4 text-gradient">Our Core QA Services</h2>
              <p className="text-zinc-400 max-w-2xl mx-auto">End-to-end quality assurance tailored for high-growth startups and SaaS platforms.</p>
            </motion.div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: <Search />, title: "Bug Audit", text: "We test your app and deliver a detailed bug report with screenshots, severity levels, and reproduction steps." },
                { icon: <Calendar />, title: "Monthly QA Support", text: "Ongoing support for every release. We handle regression, smoke, and exploratory testing so you don't have to." },
                { icon: <Cpu />, title: "Automation Setup", text: "We automate critical user flows using Playwright and Cypress to reduce manual effort and increase reliability." }
              ].map((service, i) => (
                <motion.div 
                  key={i} 
                  {...fadeIn}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-12"
                >
                  <div className="w-14 h-14 bg-violet-600 rounded-xl flex items-center justify-center mb-8">
                    {React.cloneElement(service.icon as React.ReactElement, { size: 28, className: "text-white" })}
                  </div>
                  <h3 className="text-2xl font-bold mb-4">{service.title}</h3>
                  <p className="text-zinc-400 leading-relaxed">{service.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-24 bg-zinc-900/30">
          <div className="container mx-auto px-6">
            <motion.div {...fadeIn} className="text-center mb-16">
              <h2 className="text-4xl font-bold font-outfit mb-4">A simple, effective process</h2>
              <p className="text-zinc-400">We integrate seamlessly into your development workflow without adding overhead.</p>
            </motion.div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12">
              {[
                { n: "1", title: "Share Your App", text: "Give us access to your staging or production environment." },
                { n: "2", title: "We Test & Analyze", text: "Our experts perform deep testing across browsers and devices." },
                { n: "3", title: "Detailed Reporting", text: "Receive actionable bug reports directly in Jira, Slack, or Trello." },
                { n: "4", title: "Release Support", text: "We verify fixes and support your deployment for a bug-free launch." }
              ].map((step, i) => (
                <motion.div key={i} {...fadeIn} transition={{ delay: i * 0.1 }} className="text-center">
                  <div className="step-number mx-auto mb-6">{step.n}</div>
                  <h4 className="text-xl font-bold mb-3">{step.title}</h4>
                  <p className="text-zinc-400 text-sm">{step.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Proof Section */}
        <section className="py-24">
          <div className="container mx-auto px-6">
            <motion.div 
              {...fadeIn}
              className="bg-zinc-900/50 border border-white/5 rounded-[40px] p-8 md:p-20 grid md:grid-cols-2 gap-16 items-center"
            >
              <div>
                <h2 className="text-4xl font-bold font-outfit mb-6 text-gradient">Real testing insights</h2>
                <p className="text-zinc-400 text-lg mb-10">We don't just find bugs; we provide clear, actionable reporting that helps your developers fix issues faster.</p>
                <a href="#" className="btn-secondary px-8 py-4 rounded-xl font-bold inline-block">
                  View Sample Report
                </a>
              </div>
              <div className="relative">
                <BugReport />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Why Us Section */}
        <section className="py-24">
          <div className="container mx-auto px-6 grid md:grid-cols-2 gap-20">
            <motion.div {...fadeIn}>
              <h2 className="text-4xl font-bold font-outfit mb-6 text-gradient">Why startups trust us</h2>
              <p className="text-zinc-400 text-lg">We understand the speed and agility required in the SaaS world. We aren't just testers; we are your partners in quality.</p>
            </motion.div>
            <div className="space-y-6">
              {[
                { icon: <CheckCircle />, text: "Fast 24-48h turnaround" },
                { icon: <MessageSquare />, text: "Direct Slack/Discord communication" },
                { icon: <Smartphone />, text: "Expertise in Web, iOS, and Android" },
                { icon: <Zap />, text: "Automation-first mindset" }
              ].map((item, i) => (
                <motion.div key={i} {...fadeIn} transition={{ delay: i * 0.1 }} className="flex items-center gap-4 text-xl">
                  <div className="text-violet-500">{item.icon}</div>
                  <span>{item.text}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Blog/Case Studies Section */}
        <section id="insights" className="py-24 bg-zinc-900/30">
          <div className="container mx-auto px-6">
            <motion.div {...fadeIn} className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold font-outfit mb-4 text-gradient">Testing insights & case studies</h2>
              <p className="text-zinc-400">Discover how we help startups scale their quality assurance.</p>
            </motion.div>
            <BlogSection />
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-24">
          <div className="container mx-auto px-6">
            <motion.div {...fadeIn} className="text-center mb-16">
              <h2 className="text-4xl font-bold font-outfit mb-4">Frequently Asked Questions</h2>
              <p className="text-zinc-400">Everything you need to know about our QA process.</p>
            </motion.div>
            <motion.div {...fadeIn}>
              <FAQ />
            </motion.div>
          </div>
        </section>

        {/* Final CTA */}
        <section id="audit" className="py-32 bg-gradient-to-b from-transparent to-violet-900/30 text-center">
          <div className="container mx-auto px-6">
            <motion.div {...fadeIn}>
              <h2 className="text-4xl md:text-6xl font-bold font-outfit mb-10 max-w-4xl mx-auto text-gradient">
                Get your free bug audit and see what’s breaking your app
              </h2>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a href="#" className="btn-primary px-10 py-5 rounded-2xl font-bold text-lg">
                  Get Free Bug Audit
                </a>
                <a href="#contact" className="btn-secondary px-10 py-5 rounded-2xl font-bold text-lg">
                  Contact Us
                </a>
              </div>
            </motion.div>
          </div>
        </section>
        <section id="contact" className="py-24 bg-zinc-900/30">
          <div className="container mx-auto px-6 text-center">
            <motion.div {...fadeIn} className="mb-16">
              <h2 className="text-4xl md:text-5xl font-bold font-outfit mb-4 text-gradient">Let's secure your next release</h2>
              <p className="text-zinc-400">Get in touch for a free bug audit or to discuss your QA strategy.</p>
            </motion.div>
            <motion.div {...fadeIn}>
              <ContactForm />
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="py-20 border-t border-white/5 text-center">
        <div className="container mx-auto px-6">
          <a href="#" className="text-2xl font-bold font-outfit text-white mb-8 inline-block">
            BugFree<span className="text-violet-500">QA</span>
          </a>
          <div className="flex justify-center gap-6 mb-10">
            <a href="#" className="text-zinc-400 hover:text-violet-500 transition-colors"><Mail /></a>
            <a href="#" className="text-zinc-400 hover:text-violet-500 transition-colors"><Globe /></a>
            <a href="#" className="text-zinc-400 hover:text-violet-500 transition-colors"><MessageCircle /></a>
          </div>
          <p className="text-zinc-500 text-sm">
            &copy; {new Date().getFullYear()} BugFree QA Consultancy. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
