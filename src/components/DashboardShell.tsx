'use client';

import React, { useState, useEffect } from 'react';
import { useAssetStore, UserRole } from '@/store/useAssetStore';
import { 
  Bot, LayoutDashboard, Database, CalendarDays, ClipboardCheck, Settings, 
  Search, Bell, AlertTriangle, Eye, ShieldAlert, KeyRound, Terminal, LogOut, CheckCircle, Menu, X
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface DashboardShellProps {
  children: (props: { activeTab: string }) => React.ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  const currentUser = useAssetStore((state) => state.currentUser);
  const employees = useAssetStore((state) => state.employees);
  const setCurrentUser = useAssetStore((state) => state.setCurrentUser);
  const notifications = useAssetStore((state) => state.notifications);
  const markNotificationsRead = useAssetStore((state) => state.markNotificationsRead);
  const emergencyMode = useAssetStore((state) => state.emergencyMode);
  const toggleEmergencyMode = useAssetStore((state) => state.toggleEmergencyMode);
  const addLog = useAssetStore((state) => state.addLog);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const assets = useAssetStore((state) => state.assets);
  const [searchResults, setSearchResults] = useState<any[]>([]);

  // Mobile menu
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Command Palette toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        setShowSearchResults(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Search filter implementation
  const handleSearch = (val: string) => {
    setSearchQuery(val);
    if (!val.trim()) {
      setSearchResults([]);
      return;
    }
    
    const term = val.toLowerCase();
    const matchedAssets = assets.filter(
      (a) => a.id.toLowerCase().includes(term) || a.name.toLowerCase().includes(term) || a.category.toLowerCase().includes(term)
    );
    const matchedEmployees = employees.filter(
      (e) => e.name.toLowerCase().includes(term) || e.department.toLowerCase().includes(term)
    );

    setSearchResults([
      ...matchedAssets.map((a) => ({ type: 'Asset', label: `${a.name} [${a.id}]`, id: a.id })),
      ...matchedEmployees.map((e) => ({ type: 'Employee', label: `${e.name} (${e.department})`, id: e.id }))
    ]);
  };

  const handleRoleChange = (role: UserRole) => {
    setCurrentUser(role);
    setShowRoleSwitcher(false);
    confetti({ particleCount: 30, spread: 45, colors: ['#3b82f6'] });
  };

  const getUnreadCount = () => notifications.filter((n) => !n.read).length;

  // Sidebar navigation routes based on role permissions
  const navItems = [
    { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard, roles: ['Admin', 'Asset Manager', 'Department Head', 'Employee'] },
    { id: 'assets', label: 'Asset Passports', icon: Database, roles: ['Admin', 'Asset Manager', 'Department Head', 'Employee'] },
    { id: 'bookings', label: 'Resource Planner', icon: CalendarDays, roles: ['Admin', 'Asset Manager', 'Department Head', 'Employee'] },
    { id: 'kanban', label: 'Repairs Kanban', icon: ClipboardCheck, roles: ['Admin', 'Asset Manager', 'Department Head'] },
    { id: 'extra', label: 'System Setup & Logs', icon: Settings, roles: ['Admin', 'Asset Manager', 'Department Head'] }
  ];

  const allowedNavs = navItems.filter((item) => item.roles.includes(currentUser.role));

  return (
    <div className={`min-h-screen flex text-slate-200 transition bg-mesh-dark ${emergencyMode ? 'border-4 border-red-950' : ''}`}>
      
      {/* 1. SIDEBAR NAVIGATION */}
      <aside className={`w-64 border-r border-white/5 bg-slate-950/45 backdrop-blur-xl flex flex-col justify-between shrink-0 fixed inset-y-0 left-0 z-30 transition-transform md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:block'}`}>
        <div>
          {/* Logo Brand Header */}
          <div className="p-6 border-b border-white/5 flex justify-between items-center">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center font-black text-white text-sm tracking-wider shadow-lg">
                AF
              </div>
              <div>
                <h1 className="text-sm font-black text-white uppercase tracking-widest digital-font">AssetFlow AI</h1>
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Enterprise Hub</span>
              </div>
            </div>
            <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setMobileMenuOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User badge telemetry */}
          <div className="p-4 mx-4 my-4 bg-slate-900/60 border border-white/5 rounded-xl flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center font-bold text-blue-400 uppercase text-xs">
              {currentUser.name.slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-slate-200 truncate">{currentUser.name}</h4>
              <span className="text-[9px] px-1.5 py-0.5 bg-blue-500/20 text-blue-400 font-extrabold uppercase rounded block w-fit mt-1">
                {currentUser.role}
              </span>
            </div>
          </div>

          {/* Nav links */}
          <nav className="px-4 space-y-1 pt-2">
            {allowedNavs.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                    activeTab === item.id 
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/25 shadow-lg' 
                      : 'text-slate-400 hover:bg-slate-900/40 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
          
          <div className="px-4 pt-4 mt-4 border-t border-white/5">
            <button
              onClick={() => {
                const conf = window.confirm('Are you sure you want to terminate your secure session and exit the Command Center?');
                if (conf) {
                  useAssetStore.getState().logout();
                }
              }}
              className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-400/85 hover:bg-red-950/25 hover:text-red-400 transition border border-transparent hover:border-red-500/20"
            >
              <LogOut className="w-4.5 h-4.5" />
              <span>Sign Out Gate</span>
            </button>
          </div>
        </div>


        {/* Emergency System Overrides panel in sidebar bottom */}
        <div className="p-4 border-t border-white/5 bg-slate-950/60">
          {emergencyMode ? (
            <button
              onClick={() => {
                toggleEmergencyMode();
                confetti({ particleCount: 30, spread: 45, colors: ['#22c55e'] });
              }}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5"
            >
              <CheckCircle className="w-4 h-4" />
              <span>REVOKE SYSTEM LOCKDOWN</span>
            </button>
          ) : (
            <button
              onClick={() => {
                const conf = window.confirm('WARNING: Activating emergency lockdown will freeze all standard operations, log your IP address, and notify administrative consoles. Proceed?');
                if (conf) toggleEmergencyMode();
              }}
              className="w-full py-2 bg-red-600/20 hover:bg-red-600/40 text-red-400 border border-red-500/35 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5"
            >
              <ShieldAlert className="w-4 h-4 animate-pulse" />
              <span>EMERGENCY LOCKDOWN</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main viewport block */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        
        {/* 2. TOP HUD NAVBAR */}
        <header className="h-16 border-b border-white/5 bg-slate-950/25 backdrop-blur-xl px-6 flex justify-between items-center z-10 sticky top-0">
          
          {/* Breadcrumbs and search triggers */}
          <div className="flex items-center space-x-4">
            <button className="md:hidden text-slate-400" onClick={() => setMobileMenuOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
            
            {/* Unified Search Input */}
            <div className="relative hidden md:block w-72">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-600" />
              <input
                type="text"
                placeholder="Universal Command Portal... (Ctrl+K)"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                onFocus={() => setShowSearchResults(true)}
                className="w-full bg-slate-900 border border-white/5 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition"
              />
              
              {/* Instant Results Modal */}
              {showSearchResults && (searchQuery.trim() || searchResults.length > 0) && (
                <div className="absolute top-12 left-0 right-0 glass-panel border border-white/10 p-3 bg-slate-950/90 max-h-60 overflow-y-auto z-50">
                  <div className="flex justify-between items-center mb-1 pb-1 border-b border-white/5">
                    <span className="text-[9px] font-bold text-slate-500 uppercase">Search Results</span>
                    <button onClick={() => { setShowSearchResults(false); setSearchQuery(''); }} className="text-[9px] text-slate-500">CLOSE</button>
                  </div>
                  {searchResults.length === 0 ? (
                    <span className="text-[10px] text-slate-600 italic">No matches indexed</span>
                  ) : (
                    searchResults.map((res, rIdx) => (
                      <button
                        key={rIdx}
                        onClick={() => {
                          setShowSearchResults(false);
                          setSearchQuery('');
                          setActiveTab('assets');
                          // Force asset selected triggers if matches asset
                          addLog('Global Search GoTo', `Visited ${res.type} ${res.id}`);
                        }}
                        className="w-full flex justify-between items-center p-2 hover:bg-white/5 rounded text-xs text-left"
                      >
                        <span className="text-slate-300 truncate">{res.label}</span>
                        <span className="px-1 bg-slate-800 text-slate-500 text-[9px] rounded font-bold uppercase">{res.type}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Quick HUD controls */}
          <div className="flex items-center space-x-4">
            
            {/* Interactive Role Switcher Toggle */}
            <div className="relative">
              <button
                onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
                className="px-2.5 py-1.5 bg-slate-900/80 border border-white/10 rounded-xl text-[10px] font-bold text-slate-300 uppercase tracking-widest flex items-center space-x-1 hover:border-blue-500/50 transition"
              >
                <KeyRound className="w-3.5 h-3.5 text-blue-400" />
                <span>Scope Switcher</span>
              </button>

              {showRoleSwitcher && (
                <div className="absolute right-0 top-9 w-44 glass-panel border border-white/10 p-1 bg-slate-950/90 z-50 shadow-2xl">
                  {['Admin', 'Asset Manager', 'Department Head', 'Employee'].map((role) => (
                    <button
                      key={role}
                      onClick={() => handleRoleChange(role as UserRole)}
                      className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-white/5 hover:text-white rounded-lg transition"
                    >
                      {role}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications panel with bell count */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  markNotificationsRead();
                }}
                className="p-2 bg-slate-900 border border-white/5 rounded-xl hover:bg-slate-800 transition relative"
              >
                <Bell className="w-4 h-4 text-slate-400" />
                {getUnreadCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full text-[9px] font-bold flex items-center justify-center text-white border-2 border-slate-950 animate-bounce">
                    {getUnreadCount()}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-11 w-80 glass-panel border border-white/10 bg-slate-950/95 p-3 z-50 max-h-80 overflow-y-auto">
                  <div className="flex justify-between items-center pb-2 border-b border-white/5 mb-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Alert Center</span>
                    <button onClick={() => setShowNotifications(false)} className="text-[9px] text-slate-500 hover:text-slate-300">Close</button>
                  </div>
                  <div className="space-y-2">
                    {notifications.map((n) => (
                      <div key={n.id} className="p-2 bg-slate-900/60 border border-white/5 rounded-lg text-xs">
                        <div className="flex justify-between font-bold text-slate-300">
                          <span>{n.title}</span>
                          <span className="text-[9px] text-slate-500">{new Date(n.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* 3. CORE VIEWPORT CONTAINER */}
        <main className="flex-1 p-6 overflow-y-auto">
          {children({ activeTab })}
        </main>
      </div>
    </div>
  );
}
