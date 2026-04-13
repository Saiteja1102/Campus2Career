'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { ROUTES } from '@/lib/constants';
import { useAuthStore } from '@/store/auth-store';

const navLinks = [
  { label: 'Dashboard', href: ROUTES.HOME },
  { label: 'Internships', href: ROUTES.INTERNSHIP_MARKETPLACE },
  { label: 'Network', href: '/network' },
  { label: 'Resources', href: '/resources' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { firebaseUser, profile } = useAuthStore();

  // Determine dashboard link based on user role
  const getDashboardLink = () => {
    if (!profile) return ROUTES.HOME;
    switch (profile.role) {
      case 'student':
        return ROUTES.STUDENT_DASHBOARD;
      case 'company':
        return ROUTES.COMPANY_DASHBOARD;
      case 'faculty':
        return ROUTES.FACULTY_DASHBOARD;
      default:
        return ROUTES.HOME;
    }
  };

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 w-full z-50 bg-white/60 backdrop-blur-xl shadow-sm"
    >
      <nav className="flex justify-between items-center px-4 md:px-8 py-4 max-w-[1920px] mx-auto">
        {/* Left section */}
        <div className="flex items-center gap-4 md:gap-8">
          <Link href="/" className="text-xl md:text-2xl font-bold tracking-tight text-teal-900 font-headline">
            Campus2Career
          </Link>
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`font-headline font-semibold transition-all ${
                    isActive
                      ? 'text-teal-700 border-b-2 border-teal-700 pb-1'
                      : 'text-slate-600 hover:text-teal-600'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-1 text-slate-500 mr-2">
            <Link href="/notifications" className="p-2 hover:bg-slate-100/50 rounded-full transition-all active:scale-90">
              <span className="material-symbols-outlined">notifications</span>
            </Link>
            <Link href="/messages" className="p-2 hover:bg-slate-100/50 rounded-full transition-all active:scale-90">
              <span className="material-symbols-outlined">chat_bubble</span>
            </Link>
            <Link href="/settings" className="p-2 hover:bg-slate-100/50 rounded-full transition-all active:scale-90">
              <span className="material-symbols-outlined">settings</span>
            </Link>
          </div>
          {firebaseUser ? (
            <Link
              href={getDashboardLink()}
              className="hidden sm:inline-flex bg-primary text-on-primary px-5 py-2.5 rounded-full font-semibold hover:bg-primary-dim transition-all active:scale-95 shadow-md text-sm"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href={ROUTES.LOGIN}
              className="hidden sm:inline-flex bg-primary text-on-primary px-5 py-2.5 rounded-full font-semibold hover:bg-primary-dim transition-all active:scale-95 shadow-md text-sm"
            >
              Get Started
            </Link>
          )}
          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-xl hover:bg-slate-100 transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined text-slate-600">
              {menuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden border-t border-slate-100 bg-white/90 backdrop-blur-xl overflow-hidden"
          >
            <div className="px-6 py-4 space-y-1">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${
                      isActive
                        ? 'bg-primary-container/30 text-teal-700'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <div className="border-t border-slate-100 pt-3 mt-3 flex flex-col gap-2">
                <Link href="/notifications" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50 font-semibold">
                  <span className="material-symbols-outlined text-lg">notifications</span> Notifications
                </Link>
                <Link href="/messages" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50 font-semibold">
                  <span className="material-symbols-outlined text-lg">chat_bubble</span> Messages
                </Link>
                <Link href={ROUTES.LOGIN} onClick={() => setMenuOpen(false)} className="mt-2 w-full text-center bg-primary text-white py-3 rounded-full font-bold hover:bg-primary-dim transition-colors">
                  Get Started
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
