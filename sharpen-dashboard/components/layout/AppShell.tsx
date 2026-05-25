"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { RightDrawer } from "./RightDrawer";
import { AuditTrailModal } from "../audit/AuditTrailModal";
import { useRunStore } from "@/lib/stores/run-store";
import { usePathname } from "next/navigation";

interface AppShellProps {
  children: React.ReactNode;
}

/**
 * AppShell: The interstellar container for the TestMagic platform.
 * Orchestrates the persistent navigation, the intelligence HUD, and 
 * the thematic visual atmosphere.
 */
export function AppShell({ children }: AppShellProps) {
  const { isDrawerOpen, closeDrawer, selectedContext } = useRunStore();
  const [isAuditOpen, setIsAuditOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleOpenAudit = () => setIsAuditOpen(true);
    window.addEventListener('open-audit-trail', handleOpenAudit);
    return () => window.removeEventListener('open-audit-trail', handleOpenAudit);
  }, []);

  const isAuthPage = pathname?.startsWith('/auth') || pathname?.startsWith('/legal');
  const isLandingPage = pathname === '/';

  if (isAuthPage) {
    return (
      <>
        {children}
        
        {/* Environmental Lighting (Glows) */}
        <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 bg-[#0b0f1a]">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#8b5cf6]/10 blur-[120px] rounded-full opacity-60" />
          <div className="absolute bottom-[-5%] right-[-5%] w-[35%] h-[35%] bg-blue-500/5 blur-[100px] rounded-full opacity-40" />
        </div>
      </>
    );
  }

  return (
    <div className={`${isLandingPage ? 'min-h-screen' : 'flex h-screen overflow-hidden'} w-full bg-[#0b0f1a] text-slate-200`}>
      {/* Persistent Navigation (Left) - Hide on Landing Page */}
      {!isLandingPage && <Sidebar />}

      {/* Main Orchestration Area (Center) */}
      <main className={`flex-1 relative ${isLandingPage ? "" : "overflow-y-auto theme-scrollbar"} ${!isLandingPage ? 'py-12 px-8' : ''}`}>
        <div className={`${!isLandingPage ? 'max-w-7xl mx-auto' : ''} w-full ${!isLandingPage ? 'h-full' : ''} animate-in fade-in duration-700`}>
          {children}
        </div>
      </main>

      {/* Intelligence HUD (Right) */}
      {!isLandingPage && (
        <RightDrawer 
          isOpen={isDrawerOpen} 
          onClose={closeDrawer}
          context={selectedContext}
        />
      )}

      {/* Environmental Lighting (Glows) */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 bg-[#0b0f1a]">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#8b5cf6]/10 blur-[120px] rounded-full opacity-60" />
        <div className="absolute bottom-[-5%] right-[-5%] w-[35%] h-[35%] bg-blue-500/5 blur-[100px] rounded-full opacity-40" />
        <div className="absolute top-[20%] right-[10%] w-[20%] h-[20%] bg-[#8b5cf6]/5 blur-[80px] rounded-full opacity-30" />
      </div>
      
      <AuditTrailModal isOpen={isAuditOpen} onClose={() => setIsAuditOpen(false)} />
    </div>
  );
}
