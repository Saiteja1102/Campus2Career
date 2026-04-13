'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/auth-store';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.45 } }),
};

type SessionStatus = 'pending' | 'confirmed' | 'completed' | 'declined';

interface SessionRequest {
  id: string;
  student: string;
  degree: string;
  topic: string;
  slot: string;
  status: SessionStatus;
  note: string;
  avatar: string;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const TIMES = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '3:00 PM', '4:00 PM'];

const initialRequests: SessionRequest[] = [
  { id: '1', student: 'Vikram Nair', degree: 'B.Tech CSE, 3rd Year', topic: 'Research guidance — ML thesis topic selection', slot: 'Mon 10:00 AM', status: 'pending', note: 'Looking for guidance on narrowing my research scope for the final year project.', avatar: 'V' },
  { id: '2', student: 'Ananya Reddy', degree: 'M.Tech AI, 1st Year', topic: 'Higher studies — PhD applications abroad', slot: 'Wed 2:00 PM', status: 'confirmed', note: 'Interested in applying to US universities for PhD programs in NLP.', avatar: 'A' },
  { id: '3', student: 'Siddharth Joshi', degree: 'B.Tech IT, Final Year', topic: 'GATE exam preparation strategy', slot: 'Tue 11:00 AM', status: 'pending', note: 'Need to plan my GATE 2026 preparation alongside final year project.', avatar: 'S' },
  { id: '4', student: 'Meera Shah', degree: 'B.Tech ECE, 2nd Year', topic: 'Career switch to software development', slot: 'Thu 3:00 PM', status: 'completed', note: 'Background in ECE but want to transition into SDE roles.', avatar: 'M' },
];

const statusStyle: Record<SessionStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-emerald-100 text-emerald-700',
  completed: 'bg-slate-100 text-slate-600',
  declined: 'bg-red-100 text-red-600',
};

const avatarBg = ['bg-secondary', 'bg-tertiary', 'bg-blue-500', 'bg-rose-500'];

export default function FacultyMentorshipPage() {
  const { profile } = useAuthStore();
  const [requests, setRequests] = useState<SessionRequest[]>(initialRequests);
  const [availability, setAvailability] = useState<Record<string, boolean>>({});
  const [selectedReq, setSelectedReq] = useState<SessionRequest | null>(null);
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState<'requests' | 'availability' | 'profile'>('requests');

  const facultyName = profile?.full_name || 'Faculty Member';

  const toggleSlot = (key: string) =>
    setAvailability(prev => ({ ...prev, [key]: !prev[key] }));

  const handleAction = (id: string, action: 'confirmed' | 'declined') => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: action } : r));
    setSelectedReq(null);
  };

  const saveAvailability = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const pending = requests.filter(r => r.status === 'pending').length;
  const confirmed = requests.filter(r => r.status === 'confirmed').length;
  const completed = requests.filter(r => r.status === 'completed').length;

  return (
    <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.08 } } }}>

      {/* Header */}
      <motion.div variants={fadeUp} custom={0} className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full mb-3">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
              Mentorship Portal — Faculty
            </span>
            <h1 className="font-headline text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight">
              Academic Mentor Hub
            </h1>
            <p className="text-on-surface-variant mt-1 text-sm md:text-base">
              Guide students through academics, research, and career decisions.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div variants={fadeUp} custom={1} className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8">
        {[
          { label: 'Pending Requests', value: pending, icon: 'pending_actions', color: 'text-amber-600 bg-amber-50' },
          { label: 'Confirmed Sessions', value: confirmed, icon: 'event_available', color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Completed Sessions', value: completed, icon: 'task_alt', color: 'text-secondary bg-secondary-container/30' },
          { label: 'Students Advised', value: requests.filter(r => r.status !== 'declined').length, icon: 'groups', color: 'text-indigo-600 bg-indigo-50' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-slate-50">
            <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
              <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>{s.icon}</span>
            </div>
            <p className="font-bold text-2xl text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5 leading-tight">{s.label}</p>
          </div>
        ))}
      </motion.div>

      {/* Tabs */}
      <motion.div variants={fadeUp} custom={2} className="flex gap-1 p-1 bg-surface-container rounded-2xl w-fit mb-6 flex-wrap">
        {(['requests', 'availability', 'profile'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              tab === t ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {t === 'requests'
              ? `Student Requests${pending > 0 ? ` (${pending})` : ''}`
              : t === 'availability'
              ? 'Office Hours'
              : 'My Profile'}
          </button>
        ))}
      </motion.div>

      {/* Session Requests Tab */}
      {tab === 'requests' && (
        <motion.div variants={fadeUp} custom={3} className="space-y-4">
          {requests.length === 0 && (
            <div className="text-center py-20 text-on-surface-variant">
              <span className="material-symbols-outlined text-6xl text-slate-200 mb-3 block">inbox</span>
              <p className="font-medium">No session requests yet.</p>
            </div>
          )}

          {/* Group by status */}
          {['pending', 'confirmed', 'completed', 'declined'].map(statusGroup => {
            const group = requests.filter(r => r.status === statusGroup);
            if (group.length === 0) return null;
            const labels: Record<string, string> = { pending: '⏳ Pending Review', confirmed: '✅ Confirmed', completed: '🎓 Completed', declined: '❌ Declined' };
            return (
              <div key={statusGroup}>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">{labels[statusGroup]}</p>
                <div className="space-y-3">
                  {group.map((req, i) => (
                    <div key={req.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-50 flex flex-col sm:flex-row sm:items-center gap-4 hover:shadow-md transition-shadow">
                      <div className={`w-12 h-12 rounded-2xl ${avatarBg[i % avatarBg.length]} flex items-center justify-center text-white font-bold text-lg flex-shrink-0`}>
                        {req.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h3 className="font-bold text-slate-900 text-sm">{req.student}</h3>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs text-slate-500">{req.degree}</span>
                        </div>
                        <p className="text-sm text-slate-700 font-medium truncate">{req.topic}</p>
                        <span className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                          <span className="material-symbols-outlined text-sm">schedule</span>{req.slot}
                        </span>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => setSelectedReq(req)}
                          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-full transition-colors"
                        >
                          View
                        </button>
                        {req.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleAction(req.id, 'confirmed')}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-full transition-colors"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleAction(req.id, 'declined')}
                              className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-600 text-xs font-bold rounded-full transition-colors"
                            >
                              Decline
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </motion.div>
      )}

      {/* Availability / Office Hours Tab */}
      {tab === 'availability' && (
        <motion.div variants={fadeUp} custom={3}>
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-50">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-bold text-lg text-slate-900">Office Hours Schedule</h2>
                <p className="text-xs text-slate-500 mt-0.5">Mark slots when students can book academic mentoring sessions</p>
              </div>
              <button
                onClick={saveAvailability}
                className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${saved ? 'bg-emerald-600 text-white' : 'bg-secondary text-white hover:bg-secondary-dim'}`}
              >
                {saved ? '✓ Saved!' : 'Save Schedule'}
              </button>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[500px]">
                <div className="grid grid-cols-6 gap-2 mb-3">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-end pb-1">Time</div>
                  {DAYS.map(d => (
                    <div key={d} className="text-xs font-bold text-slate-700 text-center uppercase tracking-wider">{d}</div>
                  ))}
                </div>
                {TIMES.map(time => (
                  <div key={time} className="grid grid-cols-6 gap-2 mb-2">
                    <div className="text-xs text-slate-400 font-medium flex items-center">{time}</div>
                    {DAYS.map(day => {
                      const key = `${day}-${time}`;
                      const on = availability[key];
                      return (
                        <button
                          key={key}
                          onClick={() => toggleSlot(key)}
                          className={`h-9 rounded-xl text-xs font-bold transition-all border-2 ${
                            on
                              ? 'bg-secondary border-secondary text-white shadow-sm shadow-secondary/20'
                              : 'border-slate-200 text-slate-400 hover:border-secondary/40 hover:text-secondary'
                          }`}
                        >
                          {on ? '✓' : '+'}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-6 text-center">
              Students will see these as available office hours. Sessions are 30 min by default.
            </p>
          </div>
        </motion.div>
      )}

      {/* Faculty Profile Tab */}
      {tab === 'profile' && (
        <motion.div variants={fadeUp} custom={3} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-50">
            <h2 className="font-bold text-lg text-slate-900 mb-5">Academic Mentor Profile</h2>
            <div className="space-y-4">
              {[
                { label: 'Full Name', placeholder: facultyName, icon: 'person' },
                { label: 'Department', placeholder: profile?.department || 'e.g. Computer Science', icon: 'account_balance' },
                { label: 'Designation', placeholder: profile?.designation || 'e.g. Associate Professor', icon: 'badge' },
                { label: 'Specialization', placeholder: profile?.specialization || 'e.g. Machine Learning, NLP', icon: 'psychology' },
              ].map(field => (
                <div key={field.label}>
                  <label className="text-xs font-bold text-slate-600 mb-1.5 block">{field.label}</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl">{field.icon}</span>
                    <input
                      type="text"
                      placeholder={field.placeholder}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30"
                    />
                  </div>
                </div>
              ))}
              <div>
                <label className="text-xs font-bold text-slate-600 mb-1.5 block">Research Interests / How I Can Help</label>
                <textarea
                  rows={3}
                  placeholder="Describe your areas of guidance — thesis supervision, career counseling, higher studies…"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary/30 resize-none"
                />
              </div>
              <button className="w-full py-3 bg-secondary text-white rounded-xl font-bold text-sm hover:bg-secondary-dim transition-colors">
                Save Profile
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-gradient-to-br from-secondary to-teal-800 rounded-3xl p-6 text-white">
              <span className="text-sm font-bold opacity-70 uppercase tracking-wider">Advisor Status</span>
              <h3 className="font-headline text-3xl font-extrabold mt-2 mb-1">Active</h3>
              <p className="text-sm opacity-80 mb-6">Students can book academic guidance sessions</p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Students Helped', value: requests.filter(r => r.status !== 'declined').length.toString() },
                  { label: 'Completed', value: completed.toString() },
                ].map(s => (
                  <div key={s.label} className="bg-white/10 rounded-2xl p-4">
                    <p className="font-bold text-xl">{s.value}</p>
                    <p className="text-xs opacity-70 mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-50">
              <h3 className="font-bold text-slate-900 mb-4">Mentoring Preferences</h3>
              <div className="space-y-3">
                {[
                  'Accept research guidance requests',
                  'Accept career counseling requests',
                  'Allow PhD/higher studies queries',
                  'Receive email notifications',
                  'Visible in student mentor directory',
                ].map(pref => (
                  <label key={pref} className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm text-slate-700">{pref}</span>
                    <input type="checkbox" defaultChecked className="w-4 h-4 accent-secondary" />
                  </label>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Session Detail Modal */}
      <AnimatePresence>
        {selectedReq && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setSelectedReq(null); }}
          >
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 60 }}
              className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-md p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-lg text-slate-900">Session Details</h2>
                <button onClick={() => setSelectedReq(null)} className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center hover:bg-slate-200">
                  <span className="material-symbols-outlined text-slate-600 text-lg">close</span>
                </button>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-2xl">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Student</p>
                  <p className="font-bold text-slate-900">{selectedReq.student}</p>
                  <p className="text-xs text-slate-500">{selectedReq.degree}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Session Topic</p>
                  <p className="text-sm font-medium text-slate-800">{selectedReq.topic}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Student Note</p>
                  <p className="text-sm text-slate-600 italic">"{selectedReq.note}"</p>
                </div>
                <div className="flex items-center gap-3 p-4 bg-secondary-container/20 rounded-2xl">
                  <span className="material-symbols-outlined text-secondary">schedule</span>
                  <div>
                    <p className="text-xs text-slate-400">Requested Slot</p>
                    <p className="font-bold text-slate-900">{selectedReq.slot}</p>
                  </div>
                  <span className={`ml-auto text-xs font-bold px-2 py-1 rounded-full ${statusStyle[selectedReq.status]} capitalize`}>{selectedReq.status}</span>
                </div>
                {selectedReq.status === 'pending' && (
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => handleAction(selectedReq.id, 'declined')}
                      className="flex-1 py-3 bg-red-50 text-red-600 rounded-2xl font-bold text-sm hover:bg-red-100 transition-colors border border-red-100"
                    >
                      Decline
                    </button>
                    <button
                      onClick={() => handleAction(selectedReq.id, 'confirmed')}
                      className="flex-1 py-3 bg-emerald-600 text-white rounded-2xl font-bold text-sm hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-600/20"
                    >
                      Accept Session
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
