'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import DashboardTopBar from '@/components/layout/DashboardTopBar';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.5 } }),
};

type MentorType = 'all' | 'industry' | 'academic';

interface Mentor {
  id: string;
  name: string;
  role: string;
  org: string;
  type: 'industry' | 'academic';
  expertise: string[];
  availability: 'Open' | 'Limited' | 'Full';
  sessions: number;
  rating: number;
  bio: string;
  avatar: string;
  slots: string[];
}

const mentors: Mentor[] = [
  {
    id: '1',
    name: 'Dr. Sarah Chen',
    role: 'Associate Professor, HCI',
    org: 'Stanford University',
    type: 'academic',
    expertise: ['UX Research', 'Accessibility', 'Design Thinking'],
    availability: 'Open',
    sessions: 24,
    rating: 4.9,
    bio: 'Passionate about helping students navigate academic and industry career paths. Specializes in HCI research and human-centered design methodologies.',
    avatar: '',
    slots: ['Mon 10:00 AM', 'Wed 2:00 PM', 'Fri 11:00 AM', 'Thu 4:00 PM'],
  },
  {
    id: '2',
    name: 'James Wilson',
    role: 'Design Lead',
    org: 'Adobe',
    type: 'industry',
    expertise: ['Product Design', 'Design Systems', 'Figma'],
    availability: 'Limited',
    sessions: 18,
    rating: 4.8,
    bio: 'Industry veteran with 10+ years building design systems at scale. Loves mentoring aspiring product designers break into top tech companies.',
    avatar: '',
    slots: ['Tue 3:00 PM', 'Sat 10:00 AM'],
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    role: 'Senior Product Manager',
    org: 'Google',
    type: 'industry',
    expertise: ['Product Strategy', 'Agile', 'Leadership'],
    availability: 'Open',
    sessions: 32,
    rating: 4.9,
    bio: 'PM at Google with a background in engineering. Helps students craft compelling PM narratives and crack case interview rounds.',
    avatar: '',
    slots: ['Mon 4:00 PM', 'Wed 11:00 AM', 'Thu 2:00 PM', 'Fri 9:00 AM'],
  },
  {
    id: '4',
    name: 'Prof. Rajesh Kumar',
    role: 'Head of Department, CS',
    org: 'IIT Bombay',
    type: 'academic',
    expertise: ['Machine Learning', 'Data Structures', 'Research Guidance'],
    availability: 'Open',
    sessions: 41,
    rating: 4.7,
    bio: 'With 20 years of academic experience, I guide students on research careers, higher studies, and converting classroom knowledge into industry skills.',
    avatar: '',
    slots: ['Tue 10:00 AM', 'Thu 10:00 AM', 'Sat 2:00 PM'],
  },
  {
    id: '5',
    name: 'Priya Nair',
    role: 'Engineering Manager',
    org: 'Microsoft',
    type: 'industry',
    expertise: ['Backend Engineering', 'System Design', 'Career Growth'],
    availability: 'Limited',
    sessions: 15,
    rating: 4.8,
    bio: 'EM at Microsoft Azure. I help early-career engineers understand system design, navigate performance reviews, and grow into senior roles.',
    avatar: '',
    slots: ['Wed 5:00 PM', 'Fri 3:00 PM'],
  },
  {
    id: '6',
    name: 'Dr. Anita Sharma',
    role: 'Career Counselor',
    org: 'BITS Pilani',
    type: 'academic',
    expertise: ['Career Planning', 'Interview Prep', 'Resume Building'],
    availability: 'Open',
    sessions: 56,
    rating: 5.0,
    bio: 'Dedicated career counselor who has helped 100s of students land their dream internships. Specializes in résumé reviews and mock interviews.',
    avatar: '',
    slots: ['Mon 9:00 AM', 'Tue 2:00 PM', 'Wed 9:00 AM', 'Thu 9:00 AM', 'Fri 9:00 AM'],
  },
];

const availabilityColor = {
  Open: 'bg-emerald-100 text-emerald-700',
  Limited: 'bg-amber-100 text-amber-700',
  Full: 'bg-red-100 text-red-600',
};

const typeColor = {
  industry: 'bg-blue-100 text-blue-700',
  academic: 'bg-purple-100 text-purple-700',
};

interface BookingSession {
  mentor: Mentor;
  slot: string;
  topic: string;
}

export default function MentorshipPage() {
  const [filter, setFilter] = useState<MentorType>('all');
  const [search, setSearch] = useState('');
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [booking, setBooking] = useState<{ slot: string; topic: string }>({ slot: '', topic: '' });
  const [confirmedSessions, setConfirmedSessions] = useState<BookingSession[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'browse' | 'sessions'>('browse');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const filtered = mentors.filter((m) => {
    const matchType = filter === 'all' || m.type === filter;
    const matchSearch =
      !search ||
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.org.toLowerCase().includes(search.toLowerCase()) ||
      m.expertise.some((e) => e.toLowerCase().includes(search.toLowerCase()));
    return matchType && matchSearch;
  });

  const handleBook = () => {
    if (!selectedMentor || !booking.slot || !booking.topic.trim()) return;
    setConfirmedSessions((prev) => [
      ...prev,
      { mentor: selectedMentor, slot: booking.slot, topic: booking.topic },
    ]);
    setSelectedMentor(null);
    setBooking({ slot: '', topic: '' });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3500);
  };

  const avatarBg = ['bg-primary', 'bg-secondary', 'bg-tertiary', 'bg-blue-500', 'bg-rose-500', 'bg-amber-500'];

  return (
    <div className="min-h-screen bg-surface">
      <DashboardSidebar role="student" isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <main className="lg:ml-64 min-h-screen">
        <DashboardTopBar onMenuClick={() => setIsSidebarOpen(true)} />

        <div className="p-4 md:p-8 max-w-7xl mx-auto">

          {/* Success Toast */}
          <AnimatePresence>
            {showSuccess && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3"
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                <div>
                  <p className="font-bold text-sm">Session Booked!</p>
                  <p className="text-xs text-emerald-100">You'll receive a confirmation email shortly.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.07 } } }}>

            {/* Header */}
            <motion.div variants={fadeUp} custom={0} className="mb-8">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div>
                  <h1 className="font-headline text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight">
                    Mentorship Portal
                  </h1>
                  <p className="text-on-surface-variant mt-1 text-sm md:text-base">
                    Book 1-on-1 sessions with industry professionals & college mentors.
                  </p>
                </div>
                <div className="flex gap-2 p-1 bg-surface-container rounded-2xl w-fit">
                  {(['browse', 'sessions'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-2 rounded-xl text-sm font-bold transition-all capitalize ${
                        activeTab === tab
                          ? 'bg-white text-primary shadow-sm'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {tab === 'sessions' ? `My Sessions${confirmedSessions.length > 0 ? ` (${confirmedSessions.length})` : ''}` : 'Browse Mentors'}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>

            {activeTab === 'browse' ? (
              <>
                {/* Filters */}
                <motion.div variants={fadeUp} custom={1} className="flex flex-col sm:flex-row gap-3 mb-8">
                  <div className="relative flex-1">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl">search</span>
                    <input
                      type="text"
                      placeholder="Search by name, org, or skill…"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-white border border-outline-variant/30 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {(['all', 'industry', 'academic'] as MentorType[]).map((f) => (
                      <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-3 rounded-2xl text-sm font-bold transition-all capitalize ${
                          filter === f
                            ? 'bg-primary text-white shadow-lg shadow-primary/20'
                            : 'bg-white text-on-surface-variant border border-outline-variant/30 hover:border-primary/40'
                        }`}
                      >
                        {f === 'all' ? '✦ All Mentors' : f === 'industry' ? '🏢 Industry' : '🎓 Academic'}
                      </button>
                    ))}
                  </div>
                </motion.div>

                {/* Stats row */}
                <motion.div variants={fadeUp} custom={2} className="grid grid-cols-3 gap-3 md:gap-4 mb-8">
                  {[
                    { label: 'Mentors Available', value: mentors.filter(m => m.availability !== 'Full').length, icon: 'groups', color: 'text-primary bg-primary-container/30' },
                    { label: 'Industry Experts', value: mentors.filter(m => m.type === 'industry').length, icon: 'business', color: 'text-blue-600 bg-blue-50' },
                    { label: 'Academic Guides', value: mentors.filter(m => m.type === 'academic').length, icon: 'school', color: 'text-purple-600 bg-purple-50' },
                  ].map((s) => (
                    <div key={s.label} className="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-slate-50 flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center flex-shrink-0`}>
                        <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>{s.icon}</span>
                      </div>
                      <div>
                        <p className="font-bold text-xl text-slate-900">{s.value}</p>
                        <p className="text-[10px] md:text-xs text-slate-500 leading-tight">{s.label}</p>
                      </div>
                    </div>
                  ))}
                </motion.div>

                {/* Mentor Cards */}
                <motion.div variants={fadeUp} custom={3} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
                  {filtered.map((m, i) => (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className="bg-white rounded-3xl p-6 shadow-sm border border-slate-50 hover:shadow-xl hover:-translate-y-1 transition-all group"
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <div className={`w-14 h-14 rounded-2xl ${avatarBg[i % avatarBg.length]} flex items-center justify-center text-white font-extrabold text-xl flex-shrink-0`}>
                          {m.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-slate-900 truncate">{m.name}</h3>
                          <p className="text-xs text-slate-500 truncate">{m.role}</p>
                          <p className="text-xs font-bold text-primary truncate">{m.org}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full flex-shrink-0 ${availabilityColor[m.availability]}`}>
                          {m.availability}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 mb-4 line-clamp-2 leading-relaxed">{m.bio}</p>

                      <div className="flex flex-wrap gap-1.5 mb-4">
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${typeColor[m.type]} capitalize`}>
                          {m.type === 'industry' ? '🏢 Industry' : '🎓 Academic'}
                        </span>
                        {m.expertise.slice(0, 2).map((e) => (
                          <span key={e} className="text-[10px] px-2 py-1 bg-slate-100 text-slate-600 rounded-full font-medium">{e}</span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-400 mb-5">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm text-amber-400" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                          <span className="font-bold text-slate-600">{m.rating}</span>
                        </span>
                        <span>{m.sessions} sessions done</span>
                        <span>{m.slots.length} slots open</span>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedMentor(m)}
                          disabled={m.availability === 'Full'}
                          className="flex-1 py-2.5 bg-primary text-white rounded-full text-xs font-bold hover:bg-primary-dim transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm shadow-primary/20 group-hover:shadow-primary/30"
                        >
                          {m.availability === 'Full' ? 'Fully Booked' : 'Book Session'}
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>

                {filtered.length === 0 && (
                  <div className="text-center py-20 text-on-surface-variant">
                    <span className="material-symbols-outlined text-6xl text-slate-300 mb-3 block">search_off</span>
                    <p className="font-medium">No mentors match your search.</p>
                    <button onClick={() => { setSearch(''); setFilter('all'); }} className="mt-3 text-primary text-sm font-bold hover:underline">Clear filters</button>
                  </div>
                )}
              </>
            ) : (
              /* My Sessions Tab */
              <motion.div variants={fadeUp} custom={1}>
                {confirmedSessions.length === 0 ? (
                  <div className="text-center py-24 text-on-surface-variant">
                    <span className="material-symbols-outlined text-7xl text-slate-200 mb-4 block">calendar_today</span>
                    <h3 className="font-bold text-xl text-slate-700 mb-2">No sessions booked yet</h3>
                    <p className="text-sm mb-6">Browse mentors and book your first 1-on-1 session.</p>
                    <button onClick={() => setActiveTab('browse')} className="bg-primary text-white px-6 py-3 rounded-full font-bold text-sm hover:bg-primary-dim transition-colors">
                      Browse Mentors
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <h2 className="font-bold text-lg text-slate-900">Upcoming Sessions ({confirmedSessions.length})</h2>
                    {confirmedSessions.map((s, i) => (
                      <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-50 flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl ${avatarBg[mentors.findIndex(m => m.id === s.mentor.id) % avatarBg.length]} flex items-center justify-center text-white font-bold text-lg flex-shrink-0`}>
                          {s.mentor.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-slate-900">{s.mentor.name}</h3>
                          <p className="text-xs text-slate-500">{s.mentor.role} • {s.mentor.org}</p>
                          <p className="text-xs text-primary font-medium mt-1">Topic: {s.topic}</p>
                        </div>
                        <div className="flex flex-col items-start sm:items-end gap-2">
                          <span className="text-xs font-bold bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full">
                            📅 {s.slot}
                          </span>
                          <span className="text-[10px] bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-bold">Confirmed</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        </div>
      </main>

      {/* Booking Modal */}
      <AnimatePresence>
        {selectedMentor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setSelectedMentor(null); }}
          >
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 60 }}
              className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-bold text-xl text-slate-900">Book a Session</h2>
                  <p className="text-xs text-slate-500 mt-0.5">with {selectedMentor.name}</p>
                </div>
                <button onClick={() => setSelectedMentor(null)} className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center hover:bg-slate-200 transition-colors">
                  <span className="material-symbols-outlined text-slate-600 text-lg">close</span>
                </button>
              </div>

              {/* Mentor mini-card */}
              <div className="flex items-center gap-3 mb-6 p-4 bg-slate-50 rounded-2xl">
                <div className={`w-12 h-12 rounded-xl ${avatarBg[mentors.findIndex(m => m.id === selectedMentor.id) % avatarBg.length]} flex items-center justify-center text-white font-bold text-lg`}>
                  {selectedMentor.name.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm">{selectedMentor.name}</p>
                  <p className="text-xs text-slate-500">{selectedMentor.role} · {selectedMentor.org}</p>
                  <div className="flex gap-1 mt-1">
                    {selectedMentor.expertise.map(e => (
                      <span key={e} className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">{e}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Slot Picker */}
              <div className="mb-5">
                <label className="block text-sm font-bold text-slate-700 mb-3">Choose a Time Slot</label>
                <div className="grid grid-cols-2 gap-2">
                  {selectedMentor.slots.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => setBooking(b => ({ ...b, slot }))}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border-2 transition-all ${
                        booking.slot === slot
                          ? 'border-primary bg-primary text-white'
                          : 'border-slate-200 text-slate-600 hover:border-primary/50'
                      }`}
                    >
                      📅 {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-slate-700 mb-2">Session Topic</label>
                <textarea
                  rows={3}
                  placeholder="E.g., Career roadmap advice, Resume review, Interview prep…"
                  value={booking.topic}
                  onChange={(e) => setBooking(b => ({ ...b, topic: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                />
              </div>

              <button
                onClick={handleBook}
                disabled={!booking.slot || !booking.topic.trim()}
                className="w-full py-3.5 bg-primary text-white rounded-2xl font-bold text-sm hover:bg-primary-dim transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
              >
                Confirm Booking ✓
              </button>
              <p className="text-center text-[10px] text-slate-400 mt-3">Free 30-minute session · Google Meet link sent via email</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
