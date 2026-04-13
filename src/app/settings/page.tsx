'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuthStore } from '@/store/auth-store';
import { updateUserProfile } from '@/services/user-service';
import { uploadAvatar, uploadResume } from '@/services/storage-service';

const tabs = ['Profile', 'Skills & Resume', 'Security', 'Notifications'];
const tabIcons = ['person', 'workspace_premium', 'shield', 'notifications'];

export default function SettingsPage() {
  const { firebaseUser, profile, setProfile } = useAuthStore();
  const [activeTab, setActiveTab] = useState(0);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [toastError, setToastError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const [notifPrefs, setNotifPrefs] = useState({
    newMatches: true,
    applicationUpdates: true,
    assignmentReminders: true,
    weeklyDigest: false,
  });
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    bio: '',
    university: '',
    degree: '',
    graduation_year: '',
    phone: '',
    location: '',
    skills: '',
  });

  const showToast = (msg: string, isError = false) => {
    setToast(msg);
    setToastError(isError);
    setTimeout(() => setToast(''), 3000);
  };

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        email: profile.email || firebaseUser?.email || '',
        bio: profile.bio || '',
        university: profile.university || '',
        degree: profile.degree || '',
        graduation_year: profile.graduation_year?.toString() || '',
        phone: profile.phone || '',
        location: profile.location || '',
        skills: profile.skills?.join(', ') || '',
      });
    } else if (firebaseUser) {
      setForm(f => ({ ...f, email: firebaseUser.email || '', full_name: firebaseUser.displayName || '' }));
    }
  }, [profile, firebaseUser]);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!profile?.id) return;
    setSaving(true);
    try {
      const updates = {
        full_name: form.full_name,
        bio: form.bio,
        university: form.university,
        degree: form.degree,
        graduation_year: form.graduation_year ? parseInt(form.graduation_year) : undefined,
        phone: form.phone,
        location: form.location,
        skills: form.skills ? form.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
      };
      const result = await updateUserProfile(profile.id, updates);
      if (result.success && result.data) {
        setProfile(result.data);
        showToast('Profile saved successfully! ✓');
      } else {
        throw new Error(result.error || 'Failed to save');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to save. Please try again.', true);
    }
    setSaving(false);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile?.id) return;
    setUploading(true);
    try {
      const result = await uploadAvatar(file, profile.id);
      if (result.success && result.data) {
        const updateResult = await updateUserProfile(profile.id, { avatar_url: result.data.url });
        if (updateResult.success && updateResult.data) {
          setProfile(updateResult.data);
          showToast('Profile photo updated! ✓');
        }
      } else throw new Error(result.error || 'Upload failed');
    } catch (err) {
      console.error(err);
      showToast('Failed to upload photo.', true);
    }
    setUploading(false);
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile?.id) return;
    setUploading(true);
    try {
      const result = await uploadResume(file, profile.id);
      if (result.success && result.data) {
        const updateResult = await updateUserProfile(profile.id, { resume_url: result.data.url });
        if (updateResult.success && updateResult.data) {
          setProfile(updateResult.data);
          showToast('Resume uploaded! ✓');
        }
      } else throw new Error(result.error || 'Upload failed');
    } catch (err) {
      console.error(err);
      showToast('Failed to upload resume.', true);
    }
    setUploading(false);
  };

  return (
    <>
      <Navbar />

      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 z-50 px-5 py-3 rounded-2xl shadow-xl font-bold text-white text-sm ${toastError ? 'bg-error' : 'bg-primary'}`}>
          {toast}
        </div>
      )}

      <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
      <input ref={resumeInputRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 min-h-[calc(100vh-160px)]">

        {/* Header */}
        <div className="mb-6 sm:mb-10">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-on-surface tracking-tight mb-1 font-headline">
            Settings
          </h1>
          <p className="text-on-surface-variant text-sm sm:text-base">Manage your profile and preferences.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-10">

          {/* ── Sidebar nav — horizontal scroll on mobile, vertical on lg ── */}
          <nav className="w-full lg:w-56 shrink-0">
            {/* Mobile: scrollable pill row */}
            <div className="flex lg:hidden gap-2 overflow-x-auto pb-1 no-scrollbar">
              {tabs.map((tab, i) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(i)}
                  className={`flex items-center gap-1.5 whitespace-nowrap px-4 py-2.5 rounded-full text-sm font-semibold transition-all shrink-0
                    ${activeTab === i
                      ? 'bg-primary text-white shadow-md shadow-primary/25'
                      : 'bg-white text-on-surface-variant border border-outline-variant/30'
                    }`}
                >
                  <span className="material-symbols-outlined text-[16px]">{tabIcons[i]}</span>
                  {tab}
                </button>
              ))}
            </div>

            {/* Desktop: vertical list */}
            <div className="hidden lg:flex flex-col gap-1">
              {tabs.map((tab, i) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(i)}
                  className={`flex items-center gap-3 px-5 py-3 rounded-xl text-left font-semibold transition-all
                    ${activeTab === i
                      ? 'bg-white text-primary shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                    }`}
                >
                  <span className={`material-symbols-outlined text-[20px] ${activeTab === i ? 'text-primary' : 'text-on-surface-variant'}`}>
                    {tabIcons[i]}
                  </span>
                  {tab}
                </button>
              ))}
            </div>
          </nav>

          {/* ── Tab content ── */}
          <div className="flex-1 min-w-0 space-y-6">

            {/* Profile Details */}
            {activeTab === 0 && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl sm:rounded-[2rem] p-5 sm:p-8 shadow-sm">

                {/* Avatar + name row */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 mb-8">
                  <div className="relative group shrink-0">
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt="Avatar" className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover" />
                    ) : (
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-primary-container flex items-center justify-center text-3xl sm:text-4xl font-bold text-primary">
                        {(form.full_name || 'U').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <button
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={uploading}
                      className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-white text-xl">photo_camera</span>
                    </button>
                  </div>
                  <div className="text-center sm:text-left">
                    <h2 className="text-xl sm:text-2xl font-bold text-on-surface">{form.full_name || 'Your Name'}</h2>
                    <p className="text-on-surface-variant text-sm">{form.email}</p>
                    <span className="inline-block mt-1 px-3 py-0.5 bg-primary-container/30 text-primary text-xs font-bold rounded-full capitalize">
                      {profile?.role || 'User'}
                    </span>
                    <button
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={uploading}
                      className="block sm:hidden mt-2 text-xs text-primary font-bold underline underline-offset-2"
                    >
                      {uploading ? 'Uploading…' : 'Change photo'}
                    </button>
                  </div>
                </div>

                {/* Form grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <Field label="Full Name">
                    <input className={inputCls} value={form.full_name} onChange={e => set('full_name', e.target.value)} placeholder="Your full name" />
                  </Field>
                  <Field label="Email (read-only)">
                    <input className={`${inputCls} opacity-60`} value={form.email} readOnly />
                  </Field>
                  <Field label="Phone" className="sm:col-span-1">
                    <input className={inputCls} value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 43210" />
                  </Field>
                  <Field label="Location">
                    <input className={inputCls} value={form.location} onChange={e => set('location', e.target.value)} placeholder="San Francisco, CA" />
                  </Field>
                  <Field label="Bio" className="sm:col-span-2">
                    <textarea className={`${inputCls} resize-none`} rows={3} placeholder="Tell employers about yourself…" value={form.bio} onChange={e => set('bio', e.target.value)} />
                  </Field>
                  <Field label="University">
                    <input className={inputCls} value={form.university} onChange={e => set('university', e.target.value)} placeholder="Stanford University" />
                  </Field>
                  <Field label="Degree">
                    <input className={inputCls} value={form.degree} onChange={e => set('degree', e.target.value)} placeholder="B.S. Computer Science" />
                  </Field>
                  <Field label="Graduation Year">
                    <select className={`${inputCls} appearance-none`} value={form.graduation_year} onChange={e => set('graduation_year', e.target.value)}>
                      <option value="">Select year</option>
                      {[2024, 2025, 2026, 2027, 2028, 2029].map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </Field>
                </div>

                <div className="flex justify-end pt-6 mt-2 border-t border-outline-variant/20">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full sm:w-auto px-8 py-3.5 bg-primary text-on-primary rounded-full font-bold shadow-lg shadow-primary/20 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-60"
                  >
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Skills & Resume */}
            {activeTab === 1 && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                {/* Skills */}
                <div className="bg-white rounded-2xl sm:rounded-[2rem] p-5 sm:p-8 shadow-sm">
                  <h2 className="font-bold text-lg sm:text-xl text-on-surface mb-5">Skills</h2>
                  <Field label="Your Skills (comma separated)">
                    <input
                      className={inputCls}
                      placeholder="React, TypeScript, Figma, Python…"
                      value={form.skills}
                      onChange={e => set('skills', e.target.value)}
                    />
                  </Field>
                  {form.skills && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {form.skills.split(',').map(s => s.trim()).filter(Boolean).map(skill => (
                        <span key={skill} className="px-3 py-1 bg-primary-container/20 text-primary text-sm font-bold rounded-full">{skill}</span>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="mt-6 w-full sm:w-auto px-8 py-3 bg-primary text-white rounded-full font-bold disabled:opacity-60"
                  >
                    {saving ? 'Saving…' : 'Save Skills'}
                  </button>
                </div>

                {/* Resume */}
                <div className="bg-white rounded-2xl sm:rounded-[2rem] p-5 sm:p-8 shadow-sm">
                  <h2 className="font-bold text-lg sm:text-xl text-on-surface mb-5">Resume</h2>
                  {profile?.resume_url ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-surface-container-low rounded-xl">
                      <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-primary text-3xl">description</span>
                        <div>
                          <p className="font-bold text-on-surface">Resume uploaded</p>
                          <a href={profile.resume_url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                            View resume ↗
                          </a>
                        </div>
                      </div>
                      <button
                        onClick={() => resumeInputRef.current?.click()}
                        disabled={uploading}
                        className="w-full sm:w-auto px-5 py-2 bg-surface-container text-on-surface rounded-full text-sm font-bold hover:bg-surface-container-high transition-colors"
                      >
                        {uploading ? 'Uploading…' : 'Replace'}
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => resumeInputRef.current?.click()}
                      className="border-2 border-dashed border-primary-container rounded-xl p-8 text-center cursor-pointer hover:bg-primary-container/5 transition-colors"
                    >
                      <span className="material-symbols-outlined text-4xl text-primary block mb-2">upload_file</span>
                      <p className="font-bold text-on-surface">Upload your resume</p>
                      <p className="text-sm text-on-surface-variant mt-1">PDF, DOC, or DOCX · max 5 MB</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Security */}
            {activeTab === 2 && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl sm:rounded-[2rem] p-5 sm:p-8 shadow-sm space-y-5">
                <h2 className="font-bold text-lg sm:text-xl text-on-surface">Security Settings</h2>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 bg-surface-container-low rounded-2xl">
                  <div>
                    <p className="font-bold text-on-surface">Connected Email</p>
                    <p className="text-sm text-on-surface-variant break-all">{firebaseUser?.email}</p>
                  </div>
                  <span className={`self-start sm:self-auto px-3 py-1 text-xs font-bold rounded-full shrink-0
                    ${firebaseUser?.emailVerified ? 'bg-secondary-container text-on-secondary-container' : 'bg-error-container text-on-error-container'}`}>
                    {firebaseUser?.emailVerified ? '✓ Verified' : 'Unverified'}
                  </span>
                </div>
                <div className="p-4 sm:p-5 bg-primary-container/10 rounded-2xl">
                  <p className="font-bold text-on-surface mb-1">Authentication Provider</p>
                  <p className="text-sm text-on-surface-variant">
                    {firebaseUser?.providerData?.[0]?.providerId === 'google.com' ? '🔵 Google Sign-In' : '🔒 Email & Password'}
                  </p>
                </div>
              </motion.div>
            )}

            {/* Notifications */}
            {activeTab === 3 && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl sm:rounded-[2rem] p-5 sm:p-8 shadow-sm space-y-2">
                <h2 className="font-bold text-lg sm:text-xl text-on-surface mb-4">Notification Preferences</h2>
                {[
                  { key: 'newMatches' as const, label: 'New internship matches', desc: 'AI finds internships that match your profile' },
                  { key: 'applicationUpdates' as const, label: 'Application updates', desc: 'Status changes on your applications' },
                  { key: 'assignmentReminders' as const, label: 'Assignment reminders', desc: 'Faculty assignment due date alerts' },
                  { key: 'weeklyDigest' as const, label: 'Weekly digest', desc: 'Summary of your activity and recommendations' },
                ].map((n) => (
                  <div key={n.label} className="flex items-center justify-between gap-4 py-4 border-b border-outline-variant/10 last:border-0">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-on-surface text-sm sm:text-base">{n.label}</p>
                      <p className="text-xs sm:text-sm text-on-surface-variant leading-snug">{n.desc}</p>
                    </div>
                    <button
                      onClick={() => setNotifPrefs(prev => ({ ...prev, [n.key]: !prev[n.key] }))}
                      className={`w-12 h-6 rounded-full relative transition-colors shrink-0 ${notifPrefs[n.key] ? 'bg-primary' : 'bg-slate-300'}`}
                      aria-label={`Toggle ${n.label}`}
                    >
                      <div className={`absolute top-[2px] w-5 h-5 bg-white rounded-full shadow transition-transform ${notifPrefs[n.key] ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                ))}
              </motion.div>
            )}

          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

/* ── Helpers ─────────────────────────────────────────── */
const inputCls = 'w-full bg-surface-container-low border-none rounded-xl px-4 py-3 text-sm sm:text-base focus:ring-2 focus:ring-primary/30 outline-none';

function Field({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">{label}</label>
      {children}
    </div>
  );
}
