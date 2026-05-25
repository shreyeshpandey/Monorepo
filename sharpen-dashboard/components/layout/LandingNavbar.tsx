"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "@/components/logo";
import { Menu, X, ArrowRight } from "lucide-react";

/**
 * LandingNavbar: The premium entry-point navigation for TestMagic.
 * Features dynamic glassmorphism on scroll and visionary CTAs.
 */
export function LandingNavbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "The Nexus", href: "/#nexus" },
    { label: "The Cortex", href: "/#cortex" },
    { label: "Pulse Vision", href: "/#pulse" },
    { label: "Documentation", href: "/documentation" },
  ];

  return (
    <nav 
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        isScrolled 
          ? "py-4 bg-[#0a0c14]/60 backdrop-blur-xl border-b border-white/5" 
          : "py-8 bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="hover:opacity-80 transition-opacity">
          <Logo />
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => (
            <Link 
              key={link.label}
              href={link.href}
              className="text-[13px] font-bold text-slate-400 hover:text-white tracking-tight transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-6">
          <Link 
            href="/auth/signin"
            className="text-[13px] font-bold text-white hover:text-[#8b5cf6] transition-colors"
          >
            Sign In
          </Link>
          <Link 
            href="/auth/signup"
            className="group relative px-6 py-2.5 rounded-xl bg-[#8b5cf6] text-white text-[13px] font-black uppercase tracking-widest overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] active:scale-95"
          >
            <span className="relative z-10 flex items-center gap-2">
              Deploy Guardian
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </span>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden text-white"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-[#0a0c14] border-b border-white/10 p-8 flex flex-col gap-6 md:hidden backdrop-blur-2xl"
          >
            {navLinks.map((link) => (
              <Link 
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-lg font-bold text-slate-300"
              >
                {link.label}
              </Link>
            ))}
            <hr className="border-white/10" />
            <Link 
              href="/auth/signin"
              className="text-lg font-bold text-white"
            >
              Sign In
            </Link>
            <Link 
              href="/auth/signup"
              className="w-full py-4 rounded-xl bg-[#8b5cf6] text-white text-center font-black uppercase tracking-widest"
            >
              Deploy Guardian
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
