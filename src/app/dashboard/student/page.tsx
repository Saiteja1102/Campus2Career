'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth-store';
import { getApplicationStats } from '@/services/application-service';
import { getInternships } from '@/services/internship-service';
import { getAssignmentsByStudent } from '@/services/assignment-service';
import type { Assignment } from '@/types';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

const tasks = [
  { icon: 'upload_file', title: 'Complete your profile', desc: 'Add your skills and bio to improve matches.', color: 'bg-primary-fixed/30 text-primary-dim', href: '/dashboard/student/profile' },
  { icon: 'auto_awesome', title: 'Build AI Resume', desc: 'Let AI craft a job-ready resume from your profile.', color: 'bg-secondary-container/50 text-secondary-dim', href: '/ai-resume-analyzer' },
  { icon: 'psychology', title: 'Complete a Skill Quiz', desc: 'Level up to unlock new roles.', color: 'bg-tertiary-container/50 text-tertiary-dim', href: '/dashboard/student/skill-lab' },
];

type InternshipItem = { id: string; title: string; company: string; location: string; skills: string[] };

const SEED_INTERNSHIPS: InternshipItem[] = [
  { id: 'seed-1', title: 'Product Design Intern', company: 'Lumina Systems', location: 'San Francisco (Remote)', skills: ['Figma', 'UX Research'] },
  { id: 'seed-2', title: 'ML Research Assistant', company: 'NeuroCore AI', location: 'New York (Hybrid)', skills: ['Python', 'PyTorch'] },
  { id: 'seed-3', title: 'Climate Tech Analyst', company: 'Evergreen Labs', location: 'Oslo (On-site)', skills: ['ESG', 'Data Viz'] },
];

export default function StudentDashboardPage() {
  const { profile, firebaseUser } = useAuthStore();
  const [stats, setStats] = useState({ applied: 0, interviewing: 0, offers: 0 });
  const [internships, setInternships] = useState<InternshipItem[]>(SEED_INTERNSHIPS);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);

  const firstName = profile?.full_name?.split(' ')[0] || firebaseUser?.displayName?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  useEffect(() => {
    const loadData = async () => {
      setLoadingStats(true);

      try {
        // Load application stats
        if (profile?.id) {
          const statsResult = await getApplicationStats(profile.id);
          if (statsResult) {
            setStats({
              applied: statsResult.total,
              interviewing: statsResult.shortlisted,
              offers: statsResult.accepted,
            });
          }

          // Load pending assignments
          const assignmentsResult = await getAssignmentsByStudent(profile.id);
          if (assignmentsResult.success && assignmentsResult.data) {
            setAssignments(assignmentsResult.data.filter(a => a.status === 'active').slice(0, 3));
          }
        }

        // Load recommended internships
        const internsResult = await getInternships(1, 3, { status: 'active' });
        if (internsResult && internsResult.data && internsResult.data.length > 0) {
          setInternships(internsResult.data.map(i => {
            const c = i.company;
            return {
              id: i.id,
              title: i.title,
              company: c?.company_name || 'Company',
              location: c?.location || 'Remote',
              skills: i.skills_required || []
            };
          }));
        }
      } catch (e) { console.error(e); }

      setLoadingStats(false);
    };
    loadData();
  }, [profile?.id]);

  return (
    <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.08 } } }}>
      {/* Welcome Card */}
      <motion.section variants={fadeUp} custom={0} className="relative overflow-hidden rounded-2xl md:rounded-[2rem] bg-gradient-to-br from-primary to-teal-900 p-5 md:p-10 text-white shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6 md:gap-8">
          <div className="w-full md:max-w-xl text-center md:text-left">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-[10px] md:text-xs font-medium mb-3 md:mb-4">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              <span>AI Career Insight</span>
            </div>
            <h2 className="font-headline text-2xl md:text-4xl font-extrabold tracking-tight mb-3 md:mb-4 leading-tight">
              {greeting}, {firstName}.<br />
              <span className="text-primary-fixed block md:inline mt-1 md:mt-0">Your career trajectory looks promising.</span>
            </h2>
            <p className="text-on-primary/80 text-sm md:text-lg font-medium leading-relaxed mb-6 md:mb-6">
              {stats.applied > 0
                ? `You've applied to ${stats.applied} internship${stats.applied > 1 ? 's' : ''}. ${stats.offers > 0 ? `🎉 ${stats.offers} offer!` : 'Keep going!'}`
                : "Start applying to internships to track your progress here."}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 md:gap-3">
              <Link href="/internships" className="bg-white text-primary px-6 md:px-6 py-3 md:py-3 rounded-full font-bold text-sm md:text-sm hover:bg-primary-fixed transition-colors text-center shadow-lg">Browse Internships</Link>
              <Link href="/dashboard/student/applications" className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-6 md:px-6 py-3 md:py-3 rounded-full font-bold text-sm md:text-sm hover:bg-white/20 transition-colors text-center">My Applications</Link>
            </div>
          </div>
          <div className="hidden md:flex relative w-48 h-48 items-center justify-center flex-shrink-0">
            <div className="absolute inset-0 bg-primary-fixed/30 rounded-full blur-3xl animate-pulse" />
            <div className="relative w-32 h-32 bg-gradient-to-tr from-primary-fixed to-tertiary-fixed rounded-full shadow-[inset_0_0_20px_rgba(255,255,255,0.8)] opacity-90" />
            <div className="absolute w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full translate-x-4 -translate-y-4" />
          </div>
        </div>
        <div className="absolute -right-20 -top-20 w-64 md:w-80 h-64 md:h-80 bg-teal-400/10 rounded-full blur-[100px]" />
        <div className="absolute -left-20 -bottom-20 w-64 md:w-80 h-64 md:h-80 bg-primary-fixed/10 rounded-full blur-[100px]" />
      </motion.section>

      {/* Stats */}
      <motion.div variants={fadeUp} custom={1} className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 mt-6">
        {[
          { icon: 'send', label: 'Applied', value: loadingStats ? '...' : stats.applied.toString(), badge: 'Total', iconBg: 'bg-blue-50 text-blue-600', badgeBg: 'text-blue-600 bg-blue-50' },
          { icon: 'video_call', label: 'Interviewing', value: loadingStats ? '...' : stats.interviewing.toString(), badge: 'Active', iconBg: 'bg-amber-50 text-amber-600', badgeBg: 'text-amber-600 bg-amber-50' },
          { icon: 'stars', label: 'Offers', value: loadingStats ? '...' : stats.offers.toString(), badge: stats.offers > 0 ? '🎉 Congrats!' : 'Keep going!', iconBg: 'bg-secondary-container text-secondary', badgeBg: 'text-secondary bg-secondary-container/50', filled: true },
        ].map(stat => (
          <div key={stat.label} className="bg-white rounded-2xl md:rounded-3xl p-4 md:p-5 shadow-sm border border-slate-50 flex items-center gap-4 md:gap-5">
            <div className={`w-12 h-12 md:w-14 md:h-14 ${stat.iconBg} rounded-xl md:rounded-2xl flex items-center justify-center flex-shrink-0`}>
              <span className="material-symbols-outlined text-2xl md:text-3xl" style={stat.filled ? { fontVariationSettings: "'FILL' 1" } : undefined}>{stat.icon}</span>
            </div>
            <div className="flex-1">
              <p className="text-slate-500 text-[10px] md:text-sm font-bold uppercase tracking-wider">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <p className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">{stat.value}</p>
                <span className={`text-[9px] md:text-xs font-bold ${stat.badgeBg} px-1.5 py-0.5 rounded-md hidden xs:block`}>{stat.badge}</span>
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Internships + Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-8">
        <motion.div variants={fadeUp} custom={2} className="lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
            <div>
          <h3 className="font-headline text-xl md:text-2xl font-bold text-slate-900 tracking-tight">Recommended Internships</h3>
              <p className="text-slate-500 text-xs md:text-sm mt-1">Curated based on your profile.</p>
            </div>
            <Link href="/internships" className="text-primary font-bold text-xs md:text-sm flex items-center gap-1 hover:underline whitespace-nowrap">
              View All <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>
          <div className="flex gap-3 md:gap-6 overflow-x-auto pb-2 -mx-2 px-2 snap-x snap-mandatory">
            {internships.map(item => (
              <Link key={item.id} href={`/internships/${item.id}`} className="min-w-[280px] md:min-w-[320px] bg-white rounded-2xl md:rounded-[2rem] p-3 md:p-5 shadow-sm hover:shadow-xl transition-shadow border border-slate-50 group block">
                <div className="flex justify-between items-start mb-4 md:mb-6">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-primary-container/20 flex items-center justify-center font-bold text-primary text-lg md:text-xl">{item.company.charAt(0)}</div>
                  <button className="text-slate-300 hover:text-primary transition-colors"><span className="material-symbols-outlined text-sm">bookmark</span></button>
                </div>
                <h4 className="font-bold text-base md:text-lg text-slate-900 group-hover:text-primary transition-colors line-clamp-2">{item.title}</h4>
                <p className="text-slate-500 text-xs md:text-sm mb-3 md:mb-4 line-clamp-1">{item.company} • {item.location}</p>
                <div className="flex flex-wrap gap-1 md:gap-2 mb-4 md:mb-6">
                  {item.skills.slice(0, 3).map(s => <span key={s} className="px-2 md:px-3 py-1 bg-slate-100 text-slate-600 text-[8px] md:text-[10px] font-bold rounded-full uppercase tracking-wider">{s}</span>)}
                </div>
                <div className="flex items-center justify-end">
                  <span className="bg-primary-container text-on-primary-container px-3 md:px-4 py-2 rounded-full text-xs font-bold group-hover:bg-primary group-hover:text-white transition-all">View Details</span>
                </div>
              </Link>
            ))}
          </div>
        </motion.div>

        <motion.div variants={fadeUp} custom={3} className="lg:col-span-4 space-y-3 md:space-y-4">
          <h3 className="font-headline text-xl md:text-2xl font-bold text-slate-900 tracking-tight">Quick Actions</h3>
          <div className="bg-white rounded-2xl md:rounded-[2rem] p-6 md:p-6 shadow-sm border border-slate-50 space-y-3 md:space-y-4">
            {tasks.map(task => (
              <Link key={task.title} href={task.href} className="flex items-start gap-3 md:gap-4 p-2 md:p-3 rounded-2xl hover:bg-slate-50 transition-colors group block">
                <div className={`w-9 h-9 md:w-10 md:h-10 rounded-xl ${task.color} flex items-center justify-center flex-shrink-0`}>
                  <span className="material-symbols-outlined text-base md:text-xl">{task.icon}</span>
                </div>
                <div>
                  <p className="text-xs md:text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">{task.title}</p>
                  <p className="text-[10px] md:text-[11px] text-slate-500">{task.desc}</p>
                </div>
              </Link>
            ))}
            <Link href="/internships" className="block w-full mt-3 md:mt-4 py-2 md:py-3 rounded-2xl bg-primary text-white text-xs md:text-sm font-bold hover:bg-primary-dim transition-colors text-center">Browse All Internships</Link>
          </div>
        </motion.div>
      </div>

      {/* Pending Assignments */}
      {assignments.length > 0 && (
        <motion.div variants={fadeUp} custom={4} className="bg-white rounded-2xl md:rounded-[2rem] p-6 md:p-6 shadow-sm border border-slate-50 mt-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <h3 className="font-headline text-xl md:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-500">assignment</span>
              Pending Assignments
            </h3>
            <Link href="/dashboard/student/assignments" className="text-primary font-bold text-xs md:text-sm flex items-center gap-1 hover:underline whitespace-nowrap">
              View All <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>
          <div className="space-y-2 md:space-y-3">
            {assignments.map(a => (
              <div key={a.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 md:p-4 bg-slate-50 rounded-lg md:rounded-xl">
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-900 text-sm md:text-base truncate">{a.title}</h4>
                  <p className="text-xs md:text-sm text-slate-500">Due: {new Date(a.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                </div>
                <Link href={`/dashboard/student/assignments?id=${a.id}`} className="px-3 md:px-4 py-2 bg-primary text-white text-xs md:text-sm font-bold rounded-full hover:bg-primary-dim transition-colors whitespace-nowrap">
                  Submit
                </Link>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Mentorship & Skill Lab */}
      <motion.div variants={fadeUp} custom={5} className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <Link href="/mentorship" className="bg-tertiary-fixed/20 rounded-2xl md:rounded-[2.5rem] p-6 md:p-8 relative overflow-hidden group block hover:-translate-y-1 transition-transform">
          <div className="relative z-10">
            <span className="px-3 py-1 bg-tertiary text-white text-[9px] md:text-[10px] font-bold rounded-full uppercase tracking-widest mb-4 md:mb-6 inline-block">Mentorship Spotlight</span>
            <h4 className="font-headline text-2xl md:text-3xl font-extrabold text-tertiary-dim mb-3 md:mb-4 leading-tight">Connect with<br />Senior Mentors</h4>
            <p className="text-on-tertiary-fixed-variant text-xs md:text-sm font-medium mb-6 md:mb-8 max-w-xs">Gain industry insights from professionals at top companies. Book your free 15-min session today.</p>
            <span className="bg-tertiary text-white px-4 md:px-6 py-2 md:py-3 rounded-full font-bold text-xs md:text-sm inline-block">Browse Mentors</span>
          </div>
          <div className="absolute -right-8 -bottom-8 w-40 h-40 md:w-48 md:h-48 opacity-20 group-hover:scale-110 transition-transform duration-700">
            <span className="material-symbols-outlined text-[8rem] md:text-[12rem] text-tertiary">groups</span>
          </div>
        </Link>
        <Link href="/dashboard/student/skill-lab" className="bg-secondary-fixed/20 rounded-2xl md:rounded-[2.5rem] p-6 md:p-8 relative overflow-hidden group block hover:-translate-y-1 transition-transform">
          <div className="relative z-10">
            <span className="px-3 py-1 bg-secondary text-white text-[9px] md:text-[10px] font-bold rounded-full uppercase tracking-widest mb-4 md:mb-6 inline-block">Skill Lab</span>
            <h4 className="font-headline text-2xl md:text-3xl font-extrabold text-secondary-dim mb-3 md:mb-4 leading-tight">Master<br />New Skills</h4>
            <p className="text-on-secondary-fixed-variant text-xs md:text-sm font-medium mb-6 md:mb-8 max-w-xs">Complete interactive modules and earn badges recognized by top employers.</p>
            <span className="bg-secondary text-white px-4 md:px-6 py-2 md:py-3 rounded-full font-bold text-xs md:text-sm inline-block">Start Learning</span>
          </div>
          <div className="absolute -right-8 -bottom-8 w-40 h-40 md:w-48 md:h-48 opacity-20 group-hover:scale-110 transition-transform duration-700">
            <span className="material-symbols-outlined text-[8rem] md:text-[12rem] text-secondary">psychology</span>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
}
