'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ROUTES } from '@/lib/constants';
import { signUpWithEmail, signInWithGoogle } from '@/lib/firebase';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    const { user, error: signupError } = await signUpWithEmail(email, password);
    setLoading(false);
    if (signupError) {
      setError(signupError);
    } else if (user) {
      router.push(ROUTES.ROLE_SELECTION);
    }
  };

  const handleGoogleSignup = async () => {
    setError('');
    setLoading(true);
    const { user, error: signupError } = await signInWithGoogle();
    setLoading(false);
    if (signupError) {
      setError(signupError);
    } else if (user) {
      router.push(ROUTES.ROLE_SELECTION);
    }
  };

  return (
    <main className="min-h-screen ethereal-bg flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-20 left-[10%] w-64 h-64 bg-secondary-fixed opacity-30 rounded-full blur-[100px]" />
      <div className="absolute bottom-20 right-[10%] w-72 h-72 bg-primary-fixed opacity-30 rounded-full blur-[100px]" />

      <motion.div className="w-full max-w-xl z-10" initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.1 } } }}>
        <motion.div variants={fadeUp} custom={0} className="text-center mb-10">
          <h1 className="font-headline font-extrabold text-3xl tracking-tight text-primary mb-2">Campus2Career</h1>
          <p className="text-on-surface-variant text-sm font-medium">Curating your professional future.</p>
        </motion.div>

        <motion.div variants={fadeUp} custom={1} className="glass-panel rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-12 shadow-2xl shadow-primary/5">
          <div className="flex items-center justify-between mb-8 md:mb-12 relative px-2 md:px-4">
            <div className="absolute top-1/2 left-0 w-full h-[2px] bg-surface-container-high -translate-y-1/2 z-0" />
            <div className="absolute top-1/2 left-0 w-1/3 h-[2px] bg-primary -translate-y-1/2 z-0 transition-all duration-500" />
            {[
              { num: 1, label: 'Identity', active: true },
              { num: 2, label: 'Profile', active: false },
              { num: 3, label: 'Preferences', active: false },
            ].map((step) => (
              <div key={step.num} className="relative z-10 flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${step.active ? 'bg-primary text-on-primary shadow-lg shadow-primary/20' : 'bg-surface-container-highest text-on-surface-variant'}`}>{step.num}</div>
                <span className={`text-[10px] uppercase tracking-widest font-bold ${step.active ? 'text-primary' : 'text-on-surface-variant'}`}>{step.label}</span>
              </div>
            ))}
          </div>

          <div className="space-y-8">
            <div className="space-y-2">
              <h2 className="font-headline text-2xl font-bold text-on-surface">Create your account</h2>
              <p className="text-on-surface-variant text-sm">Welcome to the portal. Let&apos;s start with the basics.</p>
            </div>

            {error && <div className="p-3 bg-error-container/20 text-error text-sm rounded-xl text-center font-medium">{error}</div>}

            <form className="space-y-6" onSubmit={handleSignup}>
              <div className="group">
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2 ml-1" htmlFor="name">Full Name</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">person</span>
                  <input className="w-full pl-12 pr-4 py-4 bg-surface-container-lowest border-none rounded-2xl ring-1 ring-outline-variant/15 focus:ring-2 focus:ring-primary-fixed focus:outline-none transition-all placeholder:text-outline-variant/50" id="name" placeholder="John Doe" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
              </div>

              <div className="group">
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2 ml-1" htmlFor="signup-email">Academic Email</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">mail</span>
                  <input className="w-full pl-12 pr-4 py-4 bg-surface-container-lowest border-none rounded-2xl ring-1 ring-outline-variant/15 focus:ring-2 focus:ring-primary-fixed focus:outline-none transition-all placeholder:text-outline-variant/50" id="signup-email" placeholder="john.doe@university.edu" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
              </div>

              <div className="group">
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2 ml-1" htmlFor="signup-password">Security Key</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">lock</span>
                  <input className="w-full pl-12 pr-12 py-4 bg-surface-container-lowest border-none rounded-2xl ring-1 ring-outline-variant/15 focus:ring-2 focus:ring-primary-fixed focus:outline-none transition-all placeholder:text-outline-variant/50" id="signup-password" placeholder="••••••••" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                  <button className="absolute right-4 top-1/2 -translate-y-1/2 text-outline-variant hover:text-on-surface transition-colors" type="button" onClick={() => setShowPassword(!showPassword)}>
                    <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>

              <div className="pt-4">
                <button className="w-full bg-gradient-to-r from-primary to-primary-dim text-on-primary font-bold py-5 rounded-full shadow-xl shadow-primary/20 hover:-translate-y-1 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group disabled:opacity-60" type="submit" disabled={loading}>
                  {loading ? 'Creating account...' : 'Continue to Profile'}
                  <span className="material-symbols-outlined text-xl group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </button>
              </div>
            </form>

            <div className="text-center pt-4 space-y-6">
              <div className="flex items-center gap-4">
                <div className="h-px flex-1 bg-outline-variant/20" />
                <span className="text-xs font-bold text-outline-variant uppercase tracking-tighter">Or join with</span>
                <div className="h-px flex-1 bg-outline-variant/20" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button onClick={handleGoogleSignup} disabled={loading} className="flex items-center justify-center gap-3 py-3 px-6 bg-surface-container-lowest rounded-xl ring-1 ring-outline-variant/15 hover:bg-surface-container-low transition-all disabled:opacity-60">
                  <img alt="Google" className="w-5 h-5" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA3AODfxHwpfv2bLY-tbtnaTCd5tv1AyaqGwsshrX4-L-AzSBZ7U19QRwbt25HywS4n4Jd7rYfzHhUP1tCwDzFxeL79uLv7mKAJB4QqtVFllmEP9LMeYx71ycD9DjhgjYYg0QKqE5WyHvxi-8q0YFvylf8kvvtbufV8bVb1uelusSbdyCetDkGoYF1vSgKCFhW3Ysu6Wrbh9qevM1GY6CC0AUOSukZdtU3yZcjwH4GRO98qLayZ_svj5Yeok6rgMhZyrVfHfDw6hPI" />
                  <span className="font-medium text-sm">Google</span>
                </button>
                <button className="flex items-center justify-center gap-3 py-3 px-6 bg-surface-container-lowest rounded-xl ring-1 ring-outline-variant/15 hover:bg-surface-container-low transition-all">
                  <img alt="LinkedIn" className="w-5 h-5" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB36JHgQ1jsuhxK8Ih3K5I9yxKOoutsEzlT8bn0yNj_G9hP16ps61s8zNbyzACj6sBgVjzJTNVpRHfG7r2zkejVggDxymubiID3ajJmsDSOPq0LLkRnJ4Iu6Cd0voNdwnCfZ8jkF0Xe3s5UuOw7mTqf1trBFj0SVTwrw3Dpx2UYTsEYlvJeLRiL7aI41sHJVUAeTxVGkuEix7SD81dWPb8S53eljH3BgThbKjuvDupti55Eb8j9OBmxuWTzP8L5ywA_NVCcQdiGNzo" />
                  <span className="font-medium text-sm">LinkedIn</span>
                </button>
              </div>

              <p className="text-sm text-on-surface-variant">
                Already have an account?
                <Link className="text-primary font-bold hover:underline underline-offset-4 ml-1" href={ROUTES.LOGIN}>Sign In</Link>
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeUp} custom={2} className="flex items-center justify-center mt-8 gap-2 text-outline-variant">
          <span className="material-symbols-outlined text-lg">verified_user</span>
          <span className="text-xs font-medium">Enterprise-grade security by Campus2Career AI</span>
        </motion.div>
      </motion.div>
    </main>
  );
}
