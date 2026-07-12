'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAssetStore } from '@/store/useAssetStore';
import DashboardShell from '@/components/DashboardShell';
import DashboardView from '@/components/DashboardView';

export default function Home() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const isAuthenticated = useAssetStore((state) => state.isAuthenticated);
  const fetchInitialData = useAssetStore((state) => state.fetchInitialData);

  // Prevent SSR hydration mismatch for Zustand persistent store
  useEffect(() => {
    setMounted(true);
    if (!isAuthenticated) {
      router.push('/login');
    } else {
      fetchInitialData();
    }
  }, [isAuthenticated, router, fetchInitialData]);

  if (!mounted || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
        <span className="text-xs text-slate-500 uppercase tracking-widest digital-font animate-pulse">Initializing HUD Interface...</span>
      </div>
    );
  }

  return (
    <DashboardShell>
      {({ activeTab }) => <DashboardView activeTab={activeTab} />}
    </DashboardShell>
  );
}

