'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import DashboardTopBar from '@/components/layout/DashboardTopBar';
import supabase from '@/lib/supabase';
import { useAuthStore } from '@/store/auth-store';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }),
};

// Demo seed internships for when DB is empty
const SEED_INTERNSHIPS = [
  { id: 'seed-1', title: 'Product Design Intern', company_id: null, company: { company_name: 'Lumina Systems', location: 'San Francisco, CA', logo_url: undefined }, type: 'remote', stipend_min: 3000, stipend_max: 4000, duration_months: 3, skills_required: ['Figma', 'UX Research', 'Prototyping'], status: 'active', created_at: new Date().toISOString() },
  { id: 'seed-2', title: 'ML Research Assistant', company_id: null, company: { company_name: 'NeuroCore AI', location: 'New York, NY', logo_url: undefined }, type: 'hybrid', stipend_min: 4000, stipend_max: 5000, duration_months: 4, skills_required: ['Python', 'PyTorch', 'ML Research'], status: 'active', created_at: new Date().toISOString() },
  { id: 'seed-3', title: 'Climate Tech Analyst', company_id: null, company: { company_name: 'Evergreen Labs', location: 'Oslo, Norway', logo_url: undefined }, type: 'onsite', stipend_min: 2500, stipend_max: 3500, duration_months: 6, skills_required: ['ESG', 'Data Viz', 'Excel'], status: 'active', created_at: new Date().toISOString() },
  { id: 'seed-4', title: 'Growth Marketing Intern', company_id: null, company: { company_name: 'Velocity Ventures', location: 'Remote', logo_url: undefined }, type: 'remote', stipend_min: 2000, stipend_max: 3000, duration_months: 3, skills_required: ['SEO', 'Copywriting', 'Analytics'], status: 'active', created_at: new Date().toISOString() },
  { id: 'seed-5', title: 'Fintech Backend Intern', company_id: null, company: { company_name: 'Prism Finance', location: 'London, UK', logo_url: undefined }, type: 'hybrid', stipend_min: 4500, stipend_max: 6000, duration_months: 4, skills_required: ['Go', 'AWS', 'PostgreSQL'], status: 'active', created_at: new Date().toISOString() },
  { id: 'seed-6', title: 'Frontend Engineer Intern', company_id: null, company: { company_name: 'TechFlow HQ', location: 'Remote', logo_url: undefined }, type: 'remote', stipend_min: 3500, stipend_max: 5000, duration_months: 3, skills_required: ['React', 'TypeScript', 'Next.js'], status: 'active', created_at: new Date().toISOString() },
];

type Internship = typeof SEED_INTERNSHIPS[0];

const typeColors: Record<string, string> = {
  remote: 'bg-secondary-container text-on-secondary-container',
  hybrid: 'bg-primary-container text-on-primary-container',
  onsite: 'bg-tertiary-container text-on-tertiary-container',
};

export default function InternshipMarketplacePage() {
  const { profile, firebaseUser } = useAuthStore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'stipend'>('newest');
  const [applying, setApplying] = useState<string | null>(null);
  const [applied, setApplied] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState('');

  const userName = profile?.full_name || firebaseUser?.displayName || 'Student';
  const userSubtitle = profile?.university || 'University';
  const userImage = profile?.avatar_url || firebaseUser?.photoURL || undefined;

  const fetchInternships = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('internships')
        .select('*, company:users!company_id(company_name, location, logo_url)')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      console.log('Fetched internships:', data?.length, error?.message);

      if (error || !data || data.length === 0) {
        console.log('Using seed data - no real internships found');
        setInternships(SEED_INTERNSHIPS as Internship[]);
      } else {
        // Use real data, filling in missing company info
        const processed = data.map(item => ({
          ...item,
          company: item.company || { company_name: 'Company', location: 'Remote', logo_url: undefined }
        }));
        setInternships(processed as unknown as Internship[]);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setInternships(SEED_INTERNSHIPS as Internship[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchInternships(); }, [fetchInternships]);

  const handleApply = async (id: string) => {
    if (applied.has(id)) return;
    setApplying(id);
    try {
      // If it's a seed internship, just mark as applied locally
      if (id.startsWith('seed-')) {
        await new Promise(r => setTimeout(r, 800));
        setApplied(prev => new Set(prev).add(id));
        setToast('Application submitted! ✓');
      } else {
        const { error } = await supabase.from('applications').insert({ internship_id: id, status: 'pending' });
        if (!error) {
          setApplied(prev => new Set(prev).add(id));
          setToast('Application submitted! ✓');
        }
      }
    } catch { setToast('Failed to apply. Please try again.'); }
    setApplying(null);
    setTimeout(() => setToast(''), 3000);
  };

  const filtered = internships
    .filter(i => {
      const q = search.toLowerCase();
      const matchesSearch = !q || i.title.toLowerCase().includes(q) ||
        (i.company as { company_name: string })?.company_name?.toLowerCase().includes(q) ||
        i.skills_required?.some(s => s.toLowerCase().includes(q));
      const matchesType = typeFilter === 'all' || i.type === typeFilter;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      if (sortBy === 'stipend') return (b.stipend_max || 0) - (a.stipend_max || 0);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  return (
    <div className="min-h-screen bg-surface">
      <DashboardSidebar
        role={profile?.role || 'student'}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <main className="lg:ml-64 min-h-screen flex flex-col">
        <DashboardTopBar
          userName={userName}
          userSubtitle={userSubtitle}
          userImage={userImage}
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        {/* Toast */}
        {toast && (
          <div className="fixed top-6 right-6 bg-primary text-white px-6 py-3 rounded-2xl shadow-xl z-50 font-bold animate-bounce">
            {toast}
          </div>
        )}

        <div className="p-4 md:p-8" style={{ background: 'radial-gradient(circle at top right, #b1efd8 0%, transparent 40%), radial-gradient(circle at bottom left, #f1d6ff 0%, transparent 40%)' }}>
          {/* Search & Filters */}
          <motion.section initial="hidden" animate="visible" variants={fadeUp} custom={0} className="max-w-7xl mx-auto mb-10">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-end gap-4 glass-card p-4 md:p-6 rounded-2xl md:rounded-[2rem] shadow-sm">
              <div className="flex-1 w-full">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Search Opportunities</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                  <input className="w-full pl-12 pr-4 py-4 bg-surface-container-lowest border-none rounded-2xl focus:ring-2 focus:ring-primary-fixed shadow-sm" placeholder="Title, company, or skill..." type="text" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                <div className="flex-1 sm:w-40">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Work Type</label>
                  <select className="w-full px-4 py-4 bg-surface-container-lowest border-none rounded-2xl focus:ring-2 focus:ring-primary-fixed shadow-sm appearance-none" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
                    <option value="all">All Types</option>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                  </select>
                </div>
                <div className="flex-1 sm:w-40">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Sort By</label>
                  <select className="w-full px-4 py-4 bg-surface-container-lowest border-none rounded-2xl focus:ring-2 focus:ring-primary-fixed shadow-sm appearance-none" value={sortBy} onChange={e => setSortBy(e.target.value as 'newest' | 'stipend')}>
                    <option value="newest">Newest</option>
                    <option value="stipend">Highest Stipend</option>
                  </select>
                </div>
              </div>
              <button
                onClick={() => { setSearch(''); setTypeFilter('all'); setSortBy('newest'); }}
                className="h-[56px] lg:h-[60px] px-6 bg-surface-container-low text-on-surface-variant font-bold rounded-2xl hover:bg-surface-container transition-colors"
              >
                Reset
              </button>
            </div>
          </motion.section>

          {/* Results */}
          <motion.section initial="hidden" animate="visible" variants={fadeUp} custom={1} className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl md:text-3xl font-headline font-extrabold text-on-surface">
                {loading ? 'Loading...' : <>{filtered.length} <span className="text-primary-dim">Internship{filtered.length !== 1 ? 's' : ''}</span></>}
              </h2>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3, 4, 5, 6].map(n => (
                  <div key={n} className="bg-white rounded-[2rem] p-6 animate-pulse">
                    <div className="w-14 h-14 bg-slate-100 rounded-2xl mb-6" />
                    <div className="h-5 bg-slate-100 rounded mb-3 w-3/4" />
                    <div className="h-4 bg-slate-100 rounded mb-6 w-1/2" />
                    <div className="h-8 bg-slate-100 rounded-full mt-8" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-24">
                <span className="material-symbols-outlined text-6xl text-outline-variant mb-4">search_off</span>
                <h3 className="text-xl font-bold text-on-surface mb-2">No internships found</h3>
                <p className="text-on-surface-variant">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filtered.map((card, i) => {
                  const company = card.company as { company_name?: string; location?: string; logo_url?: string } | null;
                  const companyName = company?.company_name || (card as { company_name?: string }).company_name || '';
                  const location = company?.location || (card as { location?: string }).location || 'Remote';
                  const isApplied = applied.has(card.id);
                  const isApplying = applying === card.id;
                  return (
                    <motion.div key={card.id} variants={fadeUp} custom={i + 2} className="glass-card group p-6 rounded-[2rem] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-14 h-14 rounded-2xl bg-primary-container/20 flex items-center justify-center text-2xl font-bold text-primary">
                          {companyName?.charAt(0)?.toUpperCase() || card.title?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <span className={`px-3 py-1 ${typeColors[card.type] || 'bg-surface-container text-on-surface-variant'} text-[10px] font-bold rounded-full uppercase tracking-tighter`}>
                          {card.type}
                        </span>
                      </div>
                      <Link href={`/internships/${card.id}`}>
                        <h3 className="text-xl font-headline font-bold mb-1 group-hover:text-primary transition-colors cursor-pointer">{card.title}</h3>
                      </Link>
                      <p className="text-slate-500 font-medium text-sm mb-4">{companyName || 'Company'} • {location}</p>
                      <div className="flex flex-wrap gap-2 mb-6">
                        {(card.skills_required || []).slice(0, 3).map((s) => (
                          <span key={s} className="px-3 py-1 bg-surface-container-low text-slate-600 text-[10px] font-bold rounded-lg">{s}</span>
                        ))}
                      </div>
                      {card.stipend_min && (
                        <p className="text-sm font-bold text-primary mb-4">${card.stipend_min.toLocaleString()} – ${card.stipend_max?.toLocaleString() ?? '?'}/mo</p>
                      )}
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-slate-400">{card.duration_months} month{card.duration_months !== 1 ? 's' : ''}</p>
                        <button
                          onClick={() => handleApply(card.id)}
                          disabled={isApplied || isApplying}
                          className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all active:scale-95 disabled:cursor-not-allowed ${isApplied ? 'bg-secondary-container text-on-secondary-container' : 'bg-primary text-white hover:bg-primary-dim'}`}
                        >
                          {isApplying ? '...' : isApplied ? '✓ Applied' : 'Quick Apply'}
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.section>
        </div>
      </main>
    </div>
  );
}
