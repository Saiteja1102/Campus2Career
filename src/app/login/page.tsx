'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ROUTES } from '@/lib/constants';
import { signInWithEmail, signInWithGoogle } from '@/lib/firebase';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const friendlyError = (msg: string) => {
    if (msg.includes('configuration-not-found') || msg.includes('operation-not-allowed')) return 'Email/Password sign-in is not enabled. Please contact support or try signing in with Google.';
    if (msg.includes('user-not-found')) return 'No account found with this email. Please sign up first.';
    if (msg.includes('wrong-password') || msg.includes('invalid-credential')) return 'Incorrect email or password.';
    if (msg.includes('invalid-email')) return 'Please enter a valid email address.';
    if (msg.includes('too-many-requests')) return 'Too many failed attempts. Please try again later.';
    if (msg.includes('popup-closed-by-user')) return 'Sign-in popup was closed. Please try again.';
    if (msg.includes('network-request-failed')) return 'Network error. Please check your internet connection.';
    return msg;
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    const { user, error: loginError } = await signInWithEmail(email, password);
    if (loginError) {
      setError(friendlyError(loginError));
      setLoading(false);
      return;
    }
    if (user) {
      // Fetch role from Supabase to redirect correctly
      try {
        const { createClient } = await import('@supabase/supabase-js');
        const sb = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );
        const { data } = await sb.from('users').select('role').eq('firebase_uid', user.uid).single();
        const role = data?.role;
        if (role === 'company') router.push(ROUTES.COMPANY_DASHBOARD);
        else if (role === 'faculty') router.push(ROUTES.FACULTY_DASHBOARD);
        else if (role === 'student') router.push(ROUTES.STUDENT_DASHBOARD);
        else router.push(ROUTES.ROLE_SELECTION); // New user — pick role
      } catch {
        router.push(ROUTES.ROLE_SELECTION);
      }
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    const { user, error: loginError } = await signInWithGoogle();
    if (loginError) {
      setError(friendlyError(loginError));
      setLoading(false);
      return;
    }
    if (user) {
      try {
        const { createClient } = await import('@supabase/supabase-js');
        const sb = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );
        const { data } = await sb.from('users').select('role').eq('firebase_uid', user.uid).single();
        const role = data?.role;
        if (role === 'company') router.push(ROUTES.COMPANY_DASHBOARD);
        else if (role === 'faculty') router.push(ROUTES.FACULTY_DASHBOARD);
        else if (role === 'student') router.push(ROUTES.STUDENT_DASHBOARD);
        else router.push(ROUTES.ROLE_SELECTION);
      } catch {
        router.push(ROUTES.ROLE_SELECTION);
      }
    }
    setLoading(false);
  };

  return (
    <main className="min-h-screen flex flex-col">
      <div className="flex-grow flex items-center justify-center p-6 bg-pastel-mesh relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-tertiary-container/30 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] bg-primary-container/30 rounded-full blur-[100px] pointer-events-none" />
        <div className="hidden lg:block absolute top-[20%] right-[10%] w-24 h-24 rounded-full bg-gradient-to-br from-tertiary-container to-white/10 blur-[2px] shadow-2xl opacity-50 border border-white/20" />
        <div className="hidden lg:block absolute bottom-[20%] left-[10%] w-32 h-32 rounded-full bg-gradient-to-tr from-primary-container to-white/10 blur-[4px] shadow-2xl opacity-40 border border-white/20" />

        <motion.div
          className="w-full max-w-[480px] z-10"
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
        >
          <motion.div
            variants={fadeUp}
            custom={0}
            className="glass-card rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-12 shadow-[0_32px_64px_-10px_rgba(44,47,49,0.06)]"
          >
            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-6 shadow-lg shadow-primary/20">
                <span className="material-symbols-outlined text-on-primary text-3xl">school</span>
              </div>
              <h1 className="font-headline text-3xl font-extrabold tracking-tight text-on-surface mb-2">Campus2Career</h1>
              <p className="text-on-surface-variant font-medium">Curating the future of work.</p>
            </div>

            {error && (
              <div className="mb-6 p-3 bg-error-container/20 text-error text-sm rounded-xl text-center font-medium">{error}</div>
            )}

            <form className="space-y-6" onSubmit={handleEmailLogin}>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-on-surface-variant ml-1" htmlFor="email">Email Address</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant">mail</span>
                  <input className="w-full pl-12 pr-4 py-4 bg-surface-container-lowest border-none outline-none focus:ring-2 focus:ring-primary-fixed rounded-2xl transition-all font-medium placeholder:text-outline-variant" id="email" placeholder="student@university.edu" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <label className="text-sm font-semibold text-on-surface-variant" htmlFor="password">Password</label>
                  <Link className="text-xs font-bold text-primary hover:text-primary-dim transition-colors" href="/forgot-password">Forgot Password?</Link>
                </div>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant">lock</span>
                  <input className="w-full pl-12 pr-4 py-4 bg-surface-container-lowest border-none outline-none focus:ring-2 focus:ring-primary-fixed rounded-2xl transition-all font-medium placeholder:text-outline-variant" id="password" placeholder="••••••••" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
              </div>

              <button className="w-full py-4 bg-gradient-to-r from-primary to-primary-dim text-on-primary font-bold rounded-full shadow-lg shadow-primary/20 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 disabled:opacity-60" type="submit" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="relative my-10">
              <div aria-hidden="true" className="absolute inset-0 flex items-center"><div className="w-full border-t border-outline-variant/15" /></div>
              <div className="relative flex justify-center text-xs"><span className="px-4 bg-white/20 backdrop-blur-sm text-on-surface-variant font-bold uppercase tracking-widest">Or continue with</span></div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button onClick={handleGoogleLogin} disabled={loading} className="flex items-center justify-center gap-3 py-3 px-4 bg-surface-container-lowest rounded-xl hover:bg-surface-container-low transition-colors duration-200 border border-outline-variant/5 disabled:opacity-60">
                <img alt="Google" className="w-5 h-5" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAtesjHcX9MpQ9_jXDRRBtzW3O-9LaqPTuKk8N3IhBOv2g_7ITtg99QZRtkri7TSokrTXV36M1_DMenk3Dzc0FjiAzj603KxzDsDdPE03sFOGgiRhezh2rPTc-ELOlw5QShchLnwfaYoCQge_tEs1Upb6um5W4pthik1iAvEPoj-9w-3SnXjOhxnNcMeyfksGRwZP76y4gHdBnrcgeWsLe588fDfTe8uPZukD6zAPpC1EuhjPBqBRbG7EwRZJ4-1kCHJwTCq8roLfY" />
                <span className="text-sm font-semibold text-on-surface">Google</span>
              </button>
              <button className="flex items-center justify-center gap-3 py-3 px-4 bg-surface-container-lowest rounded-xl hover:bg-surface-container-low transition-colors duration-200 border border-outline-variant/5">
                <img alt="LinkedIn" className="w-5 h-5" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBn8RSHboVhNqyscffuOhGZadar1aQGER1nS9S7XNNvoPnEssxMB_Aw1_aAryH-l4MsWMYM14co_yIWOA38V1MTQZ1ADqFmxK1d1WBD1ky-8QYgt0Nx2VNDcmRRts8B58UQZrJp85U3PIQsxQyfUtkfTcqz4vazQzAPzr5dbt0yKBLi3AYlSuhR3KWA9EhnOJk9gc-MD1suPPdfmHTFH8-rRYpPOF-ReP02XB4BB5NCT_l4jf2m7XOUF8uZoXFmJB-RT_8NHRvoqT0" />
                <span className="text-sm font-semibold text-on-surface">LinkedIn</span>
              </button>
            </div>

            <div className="mt-10 text-center">
              <p className="text-sm text-on-surface-variant font-medium">
                Don&apos;t have an account?{' '}
                <Link className="text-primary font-bold hover:underline decoration-primary/30" href={ROUTES.SIGNUP}>Join the Network</Link>
              </p>
            </div>
          </motion.div>

          <div className="mt-8 flex justify-center gap-6">
            <Link className="text-xs text-on-surface-variant hover:text-primary transition-colors" href="/privacy">Privacy Policy</Link>
            <Link className="text-xs text-on-surface-variant hover:text-primary transition-colors" href="/terms">Terms of Service</Link>
            <Link className="text-xs text-on-surface-variant hover:text-primary transition-colors" href="/help">Support</Link>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
