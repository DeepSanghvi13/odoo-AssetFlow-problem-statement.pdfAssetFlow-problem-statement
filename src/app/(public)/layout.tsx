'use client';

import React from 'react';
import PublicNavbar from '@/components/PublicNavbar';
import PublicFooter from '@/components/PublicFooter';

interface PublicLayoutProps {
  children: React.ReactNode;
}

export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="min-h-screen bg-mesh-dark flex flex-col justify-between relative selection:bg-blue-500/30 selection:text-white">
      {/* Ambient gradient aura animations in background */}
      <div className="absolute top-0 inset-x-0 h-[600px] bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.15),transparent_70%)] pointer-events-none z-0" />
      <div className="absolute top-[30%] left-[10%] w-[30vw] h-[30vw] bg-emerald-500/5 blur-[150px] rounded-full pointer-events-none z-0" />
      <div className="absolute top-[60%] right-[10%] w-[25vw] h-[25vw] bg-orange-500/5 blur-[150px] rounded-full pointer-events-none z-0" />

      {/* Transparent Floating Glass Navbar */}
      <PublicNavbar />

      {/* Content wrapper */}
      <main className="flex-1 pt-28 pb-12 z-10 relative">
        {children}
      </main>

      {/* Premium Glass Footer */}
      <PublicFooter />
    </div>
  );
}
