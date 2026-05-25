"use client";

import { useState, useEffect } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useRunStore } from "@/lib/stores/run-store";
import {
  Zap,
  LayoutDashboard,
  PlayCircle,
  ClipboardCheck,
  History,
  LineChart,
  ShieldCheck,
  Settings,
  Cable,
  Activity,
  BrainCircuit,
  Search
} from "lucide-react";
import { Logo } from "@/components/logo";

/**
 * Sidebar: Persistent navigation and global system state indicator.
 */
export function Sidebar() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const { activeRunId, activeRunState, activeRunMeta } = useRunStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const observatoryItems = [
    { label: "Launchpad", href: "/", icon: BrainCircuit },
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Battle Deck", href: "/battle-deck", icon: PlayCircle },
    { label: "Pulse", href: "/pulse", icon: LineChart },
  ];

  const maintenanceItems = [
    { label: "Cortex", href: "/cortex", icon: Zap },
    { label: "Audit", href: "/audit", icon: ShieldCheck },
    { label: "Documentation", href: "/documentation", icon: ClipboardCheck },
    { label: "Integrations", href: "/integrations", icon: Cable },
    { label: "Settings", href: "/settings", icon: Settings },
  ];


  return (
    <aside className="w-64 h-full border-r border-white/5 bg-[#0a0c14]/80 backdrop-blur-3xl flex flex-col pt-8 pb-6 px-4 shrink-0 z-40">
      {/* Brand Section */}
      <div className="px-3 mb-12">
        <Logo compact />
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 space-y-10 overflow-y-auto theme-scrollbar pr-1">
        {/* Vision Section */}
        <div className="space-y-4">
          <h3 className="px-4 text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 opacity-60">Vision</h3>
          <div className="space-y-1">
            {observatoryItems.map((item) => (
              <SidebarLink key={item.href} item={item} pathname={pathname} />
            ))}
          </div>
        </div>

        {/* Records Section */}
        <div className="space-y-4">
          <h3 className="px-4 text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 opacity-60">Records</h3>
          <div className="space-y-1">
            <SidebarLink
              item={{ label: "Nexus", href: "/nexus", icon: Search }}
              pathname={pathname}
            />
            <SidebarLink
              item={{ label: "Chronicles", href: "/chronicles", icon: History }}
              pathname={pathname}
            />
          </div>
        </div>

        {/* System Section */}
        <div className="space-y-4">
          <h3 className="px-4 text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 opacity-60">System</h3>
          <div className="space-y-1">
            {maintenanceItems.map((item) => (
              <SidebarLink key={item.href} item={item} pathname={pathname} />
            ))}
          </div>
        </div>
      </nav>

      {/* Global Run State Indicator */}
      {mounted && activeRunId && (
        <Link
          href={`/chronicles/${activeRunId}`}
          className="mt-6 p-5 rounded-[2rem] bg-white/[0.03] border border-white/10 group hover:border-[#8b5cf6]/40 transition-all cursor-pointer relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-4 opacity-[0.05]">
             <Activity size={40} className="text-[#8b5cf6]" />
          </div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  activeRunState === 'executing' ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]' :
                  activeRunState === 'analyzing' ? 'bg-[#8b5cf6] thinking-glow' :
                  activeRunState === 'critical' ? 'bg-rose-500 critical-pulse' : 'bg-slate-500'
                }`} />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Active Journey</span>
              </div>
            </div>
            <p className="text-sm font-black text-white mb-1 truncate italic">
              {activeRunMeta?.name || `Run #${activeRunId.slice(-4)}`}
            </p>
            <p className="text-[10px] font-bold text-[#8b5cf6] uppercase tracking-widest">
              {activeRunState}
            </p>
          </div>
        </Link>
      )}
    </aside>
  );
}

function SidebarLink({ item, pathname, onClick }: { item: any; pathname: string; onClick?: (e: React.MouseEvent) => void }) {
  // Enhanced active logic: sub-routes under chronicles should highlight chronicles
  const isExact = pathname === item.href;
  const isChronicleSub = item.href === '/chronicles' && pathname.startsWith('/chronicles/');
  const isActive = isExact || isChronicleSub;

  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={`flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 group relative ${isActive
          ? "bg-[#8b5cf6]/10 text-white shadow-[inset_0_0_20px_rgba(139,92,246,0.05)]"
          : "text-slate-500 hover:text-slate-200 hover:bg-white/[0.03]"
        }`}
    >
      {isActive && (
        <motion.div 
          layoutId="sidebar-active"
          className="absolute left-0 w-1 h-1/2 bg-[#8b5cf6] rounded-r-full"
        />
      )}
      <item.icon size={18} className={`transition-colors duration-300 ${isActive ? "text-[#8b5cf6]" : "text-slate-600 group-hover:text-slate-400"}`} />
      <span className={`text-[13px] font-bold tracking-tight transition-colors duration-300 ${isActive ? "text-white" : "text-slate-500"}`}>
        {item.label}
      </span>
      
      {isActive && (
        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#8b5cf6] animate-pulse" />
      )}
    </Link>
  );
}
