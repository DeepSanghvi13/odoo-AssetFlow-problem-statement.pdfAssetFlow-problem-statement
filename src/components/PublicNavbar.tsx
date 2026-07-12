'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Globe, Sun, Moon, ArrowRight, ChevronDown, Cpu } from 'lucide-react';

export default function PublicNavbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [lang, setLang] = useState<'EN' | 'DE' | 'FR'>('EN');
  const [showResourcesDropdown, setShowResourcesDropdown] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/features', label: 'Features' },
    { href: '/solutions', label: 'Solutions' },
    { href: '/services', label: 'Services' },
    { href: '/about', label: 'About' },
    { href: '/pricing', label: 'Pricing' }
  ];

  const resourceLinks = [
    { href: '/docs', label: 'Documentation' },
    { href: '/blog', label: 'Blog' },
    { href: '/careers', label: 'Careers' }
  ];

  return (
    <motion.header
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-7xl transition-all duration-300 ${
        scrolled 
          ? 'py-2.5 px-6 bg-slate-950/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_0_30px_rgba(59,130,246,0.15)]'
          : 'py-4 px-6 bg-slate-950/20 backdrop-blur-md border border-white/5 rounded-2xl'
      }`}
      initial={{ y: -50, opacity: 0, x: '-50%' }}
      animate={{ y: 0, opacity: 1, x: '-50%' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <div className="flex items-center justify-between">
        {/* Brand logo */}
        <Link href="/" className="flex items-center space-x-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center font-black text-white text-xs tracking-wider shadow-lg group-hover:scale-105 transition-transform duration-300">
            AF
          </div>
          <div>
            <span className="text-xs font-black text-white uppercase tracking-widest digital-font">AssetFlow AI</span>
            <span className="text-[8px] text-slate-500 font-extrabold uppercase tracking-wider block">Diagnostics OS</span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center space-x-1">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                  active ? 'text-blue-400' : 'text-slate-400 hover:text-white'
                }`}
              >
                {link.label}
                {active && (
                  <motion.span
                    layoutId="activeNavIndicator"
                    className="absolute bottom-0 left-3 right-3 h-0.5 bg-blue-500"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}

          {/* Resources Dropdown */}
          <div 
            className="relative"
            onMouseEnter={() => setShowResourcesDropdown(true)}
            onMouseLeave={() => setShowResourcesDropdown(false)}
          >
            <button className="flex items-center space-x-1 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-white transition">
              <span>Resources</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <AnimatePresence>
              {showResourcesDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute left-0 mt-1.5 w-44 bg-slate-950/90 border border-white/10 backdrop-blur-xl p-1.5 rounded-xl shadow-2xl z-50"
                >
                  {resourceLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="block px-3 py-2 text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition"
                    >
                      {link.label}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/contact"
            className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
              pathname === '/contact' ? 'text-blue-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            Contact
          </Link>
        </nav>

        {/* Global Controls & Call to Actions */}
        <div className="hidden lg:flex items-center space-x-3.5">
          {/* Language Selector */}
          <button 
            onClick={() => setLang(l => l === 'EN' ? 'DE' : l === 'DE' ? 'FR' : 'EN')}
            className="p-2 text-slate-400 hover:text-white bg-white/5 rounded-lg border border-white/5 transition flex items-center space-x-1 text-[10px] font-bold"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang}</span>
          </button>

          {/* Theme Selector */}
          <button
            onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
            className="p-2 text-slate-400 hover:text-white bg-white/5 rounded-lg border border-white/5 transition"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          {/* Portal Gate Links */}
          <Link
            href="/login"
            className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white transition"
          >
            Login
          </Link>

          <Link
            href="/signup"
            className="px-3.5 py-1.5 bg-slate-900 border border-white/10 hover:border-blue-500/50 text-slate-300 hover:text-white text-xs font-extrabold uppercase tracking-widest rounded-xl transition"
          >
            Sign Up
          </Link>

          <Link
            href="/book-demo"
            className="px-3.5 py-1.5 bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white text-xs font-extrabold uppercase tracking-widest rounded-xl transition shadow-[0_0_15px_rgba(59,130,246,0.3)] flex items-center space-x-1"
          >
            <span>Book Demo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Mobile Hamburger menu */}
        <div className="lg:hidden flex items-center space-x-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 bg-slate-900 border border-white/5 text-slate-400 hover:text-white rounded-xl"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden mt-4 pt-4 border-t border-white/5 flex flex-col space-y-3"
          >
            {[...navLinks, ...resourceLinks, { href: '/contact', label: 'Contact' }].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition"
              >
                {link.label}
              </Link>
            ))}

            <div className="pt-4 border-t border-white/5 flex flex-col space-y-2.5">
              <div className="flex space-x-2 px-3">
                <button 
                  onClick={() => setLang(l => l === 'EN' ? 'DE' : 'EN')}
                  className="flex-1 py-1.5 bg-slate-900 text-slate-300 border border-white/5 text-[10px] font-bold uppercase rounded-lg"
                >
                  Lang: {lang}
                </button>
                <button
                  onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
                  className="flex-1 py-1.5 bg-slate-900 text-slate-300 border border-white/5 text-[10px] font-bold uppercase rounded-lg flex items-center justify-center space-x-1"
                >
                  Theme: {theme}
                </button>
              </div>

              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2 bg-slate-900 border border-white/5 text-slate-300 font-bold text-xs uppercase tracking-wider rounded-xl text-center"
              >
                Login Portal
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2 bg-slate-800 border border-white/10 text-slate-200 font-bold text-xs uppercase tracking-wider rounded-xl text-center"
              >
                Sign Up Account
              </Link>
              <Link
                href="/book-demo"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-emerald-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl text-center"
              >
                Book Live Demo
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
