'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ROUTES } from '@/lib/constants';
import { useAuthStore } from '@/store/auth-store';

const roles = [
  {
    id: 'student' as const,
    icon: 'school',
    title: 'Student',
    description: 'Launch your career with AI-powered resume building, skill labs, and direct access to top-tier internships tailored to your academic profile.',
    bgColor: 'bg-secondary-fixed',
    textColor: 'text-on-secondary-fixed',
    href: ROUTES.STUDENT_DASHBOARD,
  },
  {
    id: 'company' as const,
    icon: 'business_center',
    title: 'Company',
    description: 'Bridge the talent gap. Post internships, manage applicants through intelligent filtering, and connect with the next generation of industry leaders.',
    bgColor: 'bg-primary-fixed',
    textColor: 'text-on-primary-fixed',
    href: ROUTES.COMPANY_DASHBOARD,
  },
  {
    id: 'faculty' as const,
    icon: 'account_balance',
    title: 'Faculty',
    description: 'Guide your students to success. Monitor placement metrics, manage university partnerships, and curate academic career pathways.',
    bgColor: 'bg-tertiary-fixed',
    textColor: 'text-on-tertiary-fixed',
    href: ROUTES.FACULTY_DASHBOARD,
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: 0.3 + i * 0.15, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

export default function RoleSelectionPage() {
  const router = useRouter();
  const { firebaseUser, profile, initialized, loading, setProfile } = useAuthStore();
  const [selecting, setSelecting] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Redirect if not authenticated or already has profile
  useEffect(() => {
    if (!initialized || loading) return;

    if (!firebaseUser) {
      router.replace(ROUTES.LOGIN);
      return;
    }

    // If user already has a profile, redirect to their dashboard
    if (profile) {
      const dashboardRoutes = {
        student: ROUTES.STUDENT_DASHBOARD,
        company: ROUTES.COMPANY_DASHBOARD,
        faculty: ROUTES.FACULTY_DASHBOARD,
      };
      router.replace(dashboardRoutes[profile.role]);
    }
  }, [initialized, loading, firebaseUser, profile, router]);

  const handleRoleSelect = async (role: typeof roles[0]) => {
    if (!firebaseUser) { router.push('/login'); return; }
    setSelecting(role.id);
    setError('');

    try {
      // Save to Supabase via server API
      const res = await fetch('/api/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firebase_uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          full_name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
          role: role.id,
          avatar_url: firebaseUser.photoURL || null,
        }),
      });
      const result = await res.json();

      if (!res.ok) {
        setError(result.error || 'Failed to save profile');
        setSelecting(null);
        return;
      }

      if (result.data) {
        setProfile(result.data);
      }

      // Navigate to dashboard
      router.push(role.href);
    } catch (err) {
      console.error('API call failed:', err);
      setError('Network error. Please try again.');
      setSelecting(null);
    }
  };

  // Show loading while checking auth
  if (!initialized || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-on-surface-variant font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!firebaseUser) {
    return null;
  }

  return (
    <main className="min-h-screen bg-pastel-mesh flex flex-col items-center justify-center px-6 py-14 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[30%] w-[40rem] h-[40rem] bg-tertiary-container/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[20%] w-[40rem] h-[40rem] bg-primary-container/20 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        className="relative z-10 max-w-5xl w-full"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
      >
        <motion.div
          className="text-center mb-16"
          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } }}
        >
          <div className="inline-flex items-center gap-2 bg-primary-container/30 text-primary px-4 py-2 rounded-full text-sm font-bold mb-6">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
            Welcome, {firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User'}!
          </div>
          <h1 className="font-headline text-3xl md:text-6xl font-extrabold text-on-surface leading-tight tracking-tight mb-4">
            Who are you on<br /><span className="text-primary text-4xl md:text-6xl">Campus2Career?</span>
          </h1>
          <p className="text-on-surface-variant font-medium text-lg max-w-xl mx-auto">Select your role to access your personalized platform experience.</p>
          {error && <p className="mt-4 text-error text-sm font-medium bg-error-container/20 px-4 py-2 rounded-lg inline-block">{error}</p>}
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {roles.map((role, i) => (
            <motion.button
              key={role.id}
              variants={cardVariants}
              custom={i}
              onClick={() => handleRoleSelect(role)}
              disabled={!!selecting}
              className={`group text-left p-8 rounded-[2rem] ${role.bgColor} transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 active:scale-[0.98] disabled:opacity-70 relative overflow-hidden`}
            >
              {selecting === role.id && (
                <div className="absolute inset-0 bg-black/10 flex items-center justify-center rounded-[2rem]">
                  <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              <div className={`w-16 h-16 rounded-2xl ${role.textColor} bg-black/10 flex items-center justify-center mb-6`}>
                <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>{role.icon}</span>
              </div>
              <h2 className={`font-headline text-3xl font-extrabold ${role.textColor} mb-4`}>{role.title}</h2>
              <p className={`text-sm ${role.textColor} opacity-80 leading-relaxed mb-8`}>{role.description}</p>
              <div className={`flex items-center gap-2 ${role.textColor} font-bold text-sm`}>
                <span>Get Started</span>
                <span className="material-symbols-outlined text-lg transition-transform group-hover:translate-x-2">arrow_forward</span>
              </div>
            </motion.button>
          ))}
        </div>

        <motion.div
          variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { delay: 0.8 } } }}
          className="text-center mt-12"
        >
          <a className="font-body text-sm font-medium text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center gap-2 group" href="/contact">
            Need help deciding? Contact our support team
            <span className="material-symbols-outlined text-lg transition-transform group-hover:translate-x-1">arrow_forward</span>
          </a>
        </motion.div>
      </motion.div>
    </main>
  );
}
