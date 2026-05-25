"use client";

import React, { useState } from "react";
import { 
  Shield, 
  Key, 
  Globe, 
  Settings2, 
  Terminal,
  Save,
  Info,
  ChevronRight
} from "lucide-react";

export default function GlobalSettings() {
  const [activeTab, setActiveTab] = useState("auth");

  const sections = [
    { id: "auth", label: "Identity & Keys", icon: <Key size={14} /> },
    { id: "providers", label: "MCP Controllers", icon: <Globe size={14} /> },
    { id: "engine", label: "Execution Engine", icon: <Terminal size={14} /> }
  ];

  return (
    <div className="space-y-12 pb-20 animate-in fade-in duration-1000">
      <header className="space-y-1">
        <h2 className="text-4xl font-black tracking-tight text-white italic">Platform <span className="text-[#8b5cf6]">Control</span></h2>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Global Configuration & Interlink Protocol</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Navigation */}
        <nav className="col-span-12 md:col-span-3 space-y-2">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveTab(section.id)}
              className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === section.id 
                  ? "bg-[#8b5cf6] text-white shadow-lg shadow-[#8b5cf6]/20" 
                  : "bg-white/5 text-slate-500 hover:text-white hover:bg-white/10 border border-transparent"
              }`}
            >
              <div className="flex items-center gap-3">
                {section.icon}
                <span>{section.label}</span>
              </div>
              <ChevronRight size={12} className={activeTab === section.id ? "opacity-100" : "opacity-0"} />
            </button>
          ))}
        </nav>

        {/* Workspace */}
        <section className="col-span-12 md:col-span-9 p-10 rounded-[3rem] bg-white/[0.02] border border-white/5 space-y-12">
          {activeTab === "auth" && (
            <div className="space-y-10 animate-in fade-in slide-in-from-right-2 duration-500">
              <div className="space-y-6">
                <div className="flex items-center gap-3 text-white">
                  <Shield size={18} className="text-[#8b5cf6]" />
                  <h3 className="text-lg font-black tracking-tight italic">Gemini Neural Access</h3>
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">API KEY</label>
                  <div className="relative group">
                    <input 
                      type="password"
                      defaultValue="***************************"
                      className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-6 py-4 text-sm text-slate-400 focus:outline-none focus:border-[#8b5cf6]/50 focus:bg-white/[0.05] transition-all"
                    />
                    <button className="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] font-black uppercase tracking-widest text-[#8b5cf6]">Reveal</button>
                  </div>
                  <p className="text-[9px] text-slate-600 ml-2">Used for high-fidelity failure analysis and intelligent healing.</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3 text-white">
                  <Globe size={18} className="text-[#8b5cf6]" />
                  <h3 className="text-lg font-black tracking-tight italic">Zephyr Cloud Endpoint</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Base URL</label>
                      <input 
                        type="text"
                        defaultValue="https://api.zephyr.atlassian.net"
                        className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-6 py-4 text-sm text-slate-400"
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Project Key</label>
                      <input 
                        type="text"
                        defaultValue="TM-CLOUD"
                        className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-6 py-4 text-sm text-slate-400"
                      />
                   </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "providers" && (
            <div className="h-64 flex flex-col items-center justify-center space-y-6 animate-in fade-in slide-in-from-right-2 duration-500 opacity-40">
               <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center text-slate-500 italic font-black text-2xl">
                  MCP
               </div>
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">
                  Advanced Provider Logic Managed via <br /> the Command Center Dashboard
               </p>
            </div>
          )}
          
          <footer className="pt-10 border-t border-white/5 flex items-center justify-between">
             <div className="flex items-center gap-2 text-rose-400/60">
                <Info size={14} />
                <span className="text-[10px] font-bold tracking-tight">Changes require platform restart to take effect.</span>
             </div>
             <button className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-[#8b5cf6] text-[10px] font-black uppercase tracking-widest text-white hover:bg-[#7c3aed] transition-all shadow-lg shadow-[#8b5cf6]/20 active:scale-95">
                <Save size={14} />
                Save Infrastructure config
             </button>
          </footer>
        </section>
      </div>
    </div>
  );
}
