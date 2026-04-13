'use client';

import { useState, useEffect, use } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuthStore } from '@/store/auth-store';
import { getInternshipById } from '@/services/internship-service';
import { createApplication, checkExistingApplication } from '@/services/application-service';

type InternshipDisplay = {
  id: string; title: string; company: string; location: string; type: string;
  stipend: string; duration: string; deadline: string; posted: string;
  applicants: number; matchScore: number; description: string;
  responsibilities: string[]; requirements: string[]; skills: string[]; perks: string[];
};

const SEED: Record<string, InternshipDisplay> = {
  'seed-1': { id: 'seed-1', title: 'Product Design Intern', company: 'Lumina Systems', location: 'San Francisco, CA', type: 'Remote', stipend: '$3,000–$4,000/mo', duration: '3 months', deadline: 'May 30, 2025', posted: '2 days ago', applicants: 48, matchScore: 94, description: 'Join our design team to shape the next generation of creative tools. You\'ll work with senior designers on real shipping products.', responsibilities: ['Create wireframes and prototypes in Figma', 'Conduct user research sessions', 'Collaborate with engineering teams', 'Maintain the design system'], requirements: ['Pursuing degree in Design or HCI', 'Strong Figma portfolio', 'Good communication skills'], skills: ['Figma', 'UX Research', 'Prototyping'], perks: ['Stipend', 'Mentorship', 'Return offer'] },
  'seed-2': { id: 'seed-2', title: 'ML Research Assistant', company: 'NeuroCore AI', location: 'New York, NY', type: 'Hybrid', stipend: '$4,000–$5,000/mo', duration: '4 months', deadline: 'June 15, 2025', posted: '5 hours ago', applicants: 23, matchScore: 98, description: 'Work on cutting-edge machine learning research in computer vision and NLP. Contribute to papers and production systems.', responsibilities: ['Implement ML experiments in PyTorch', 'Run experiments and log results', 'Co-author research papers', 'Present findings to the team'], requirements: ['Strong Python/ML background', 'Experience with PyTorch or TensorFlow', 'Pursuing CS/ML degree'], skills: ['Python', 'PyTorch', 'ML Research'], perks: ['$5k stipend', 'Housing allowance', 'Conference travel'] },
  'seed-3': { id: 'seed-3', title: 'Climate Tech Analyst', company: 'Evergreen Labs', location: 'Oslo, Norway', type: 'On-site', stipend: '$2,500–$3,500/mo', duration: '6 months', deadline: 'April 30, 2025', posted: '1 day ago', applicants: 67, matchScore: 82, description: 'Analyze climate data and ESG metrics to help companies reduce their carbon footprint. Hands-on impact from day one.', responsibilities: ['Analyze climate datasets', 'Build ESG dashboards', 'Report to sustainability leads', 'Support carbon accounting'], requirements: ['Data analysis background', 'Excel/Python skills', 'Interest in sustainability'], skills: ['ESG', 'Data Viz', 'Excel', 'Python'], perks: ['Relocation support', 'Visa sponsorship', 'Health insurance'] },
};

export default function InternshipDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { profile } = useAuthStore();
  const [internship, setInternship] = useState<InternshipDisplay | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 4000); };

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      // Check seed data first
      if (id in SEED) {
        setInternship(SEED[id]);
        setLoading(false);
        return;
      }

      try {
        const result = await getInternshipById(id);

        if (result.success && result.data) {
          const data = result.data;
          const c = data.company;
          setInternship({
            id: data.id,
            title: data.title,
            company: c?.company_name || 'Company',
            location: c?.location || data.location || 'Remote',
            type: data.type,
            stipend: data.stipend_min ? `$${data.stipend_min.toLocaleString()}–$${data.stipend_max?.toLocaleString() || '?'}/mo` : 'Negotiable',
            duration: `${data.duration_months} months`,
            deadline: data.application_deadline ? new Date(data.application_deadline).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Open',
            posted: new Date(data.created_at).toLocaleDateString(),
            applicants: 0,
            matchScore: 85,
            description: data.description,
            responsibilities: [],
            requirements: data.requirements || [],
            skills: data.skills_required || [],
            perks: [],
          });

          // Check if already applied
          if (profile?.id) {
            const existingApp = await checkExistingApplication(profile.id, data.id);
            if (existingApp.success && existingApp.data) {
              setApplied(true);
            }
          }
        } else {
          router.push('/internships');
        }
      } catch {
        router.push('/internships');
      }
      setLoading(false);
    };
    load();
  }, [id, router, profile?.id]);

  const submitApplication = async () => {
    if (!profile?.id) {
      router.push('/login');
      return;
    }

    if (profile.role !== 'student') {
      showToast('Only students can apply to internships.');
      return;
    }

    setApplying(true);
    try {
      // For seed internships, show success but note it's a demo
      if (id.startsWith('seed-')) {
        setApplied(true);
        setShowModal(false);
        showToast('Demo application submitted! (This is seed data - real applications will appear in your tracker)');
        setApplying(false);
        return;
      }

      const result = await createApplication({
        internship_id: id,
        student_id: profile.id,
        cover_letter: coverLetter || undefined,
        status: 'pending',
      });

      if (!result.success) {
        throw new Error(result.error || 'Failed to submit application');
      }

      setApplied(true);
      setShowModal(false);
      showToast('Application submitted successfully! 🎉');
    } catch (err) {
      console.error(err);
      showToast('Failed to apply. Try again.');
    }
    setApplying(false);
  };

  if (loading) return (
    <><Navbar /><main className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-12"><div className="animate-pulse space-y-6"><div className="h-10 bg-slate-100 rounded w-1/2" /><div className="h-64 bg-slate-100 rounded-2xl" /><div className="h-40 bg-slate-100 rounded-2xl" /></div></main><Footer /></>
  );

  if (!internship) return null;

  return (
    <>
      <Navbar />
      {toast && <div className="fixed top-6 right-6 bg-primary text-white px-6 py-3 rounded-2xl shadow-xl z-50 font-bold">{toast}</div>}

      {/* Apply Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 md:p-6">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl md:rounded-[2rem] p-6 md:p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="font-headline text-2xl font-bold mb-2">Apply to {internship.title}</h2>
            <p className="text-on-surface-variant text-sm mb-6">{internship.company} • {internship.location}</p>
            <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">Cover Letter (optional)</label>
            <textarea className="w-full border border-outline-variant/20 rounded-2xl p-4 text-sm resize-none focus:ring-2 focus:ring-primary-fixed outline-none" rows={6} placeholder="Tell them why you're the perfect fit..." value={coverLetter} onChange={e => setCoverLetter(e.target.value)} />
            <div className="flex flex-col sm:flex-row gap-4 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-3 border border-outline-variant rounded-full font-bold text-sm hover:bg-slate-50 transition-colors order-2 sm:order-1">Cancel</button>
              <button onClick={submitApplication} disabled={applying} className="flex-1 py-3 bg-primary text-white rounded-full font-bold text-sm hover:bg-primary-dim transition-colors disabled:opacity-60 order-1 sm:order-2">
                {applying ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link href="/internships" className="inline-flex items-center gap-2 text-sm text-on-surface-variant hover:text-primary transition-colors mb-6 md:mb-8 group">
            <span className="material-symbols-outlined text-lg group-hover:-translate-x-1 transition-transform">arrow_back</span>Back to Marketplace
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6 md:space-y-8">
              <div className="bg-white rounded-2xl md:rounded-[2rem] p-6 md:p-8 shadow-sm">
                <div className="flex flex-col sm:flex-row items-start justify-between mb-6 gap-4">
                  <div className="flex items-center gap-4 md:gap-5">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-primary-container/20 rounded-xl md:rounded-2xl flex items-center justify-center text-xl md:text-2xl font-bold text-primary">{internship.company.charAt(0)}</div>
                    <div>
                      <h1 className="font-headline text-2xl md:text-3xl font-extrabold text-on-surface leading-tight">{internship.title}</h1>
                      <p className="text-on-surface-variant font-medium text-sm md:text-base">{internship.company} • {internship.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-primary-container/20 px-3 py-1.5 rounded-full self-start">
                    <span className="material-symbols-outlined text-primary text-sm">auto_awesome</span>
                    <span className="text-xs md:text-sm font-bold text-primary">{internship.matchScore}% Match</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 md:gap-3">
                  {[{ icon: 'location_on', text: internship.type }, { icon: 'payments', text: internship.stipend }, { icon: 'schedule', text: internship.duration }, { icon: 'event', text: `Deadline: ${internship.deadline}` }].map(tag => (
                    <span key={tag.text} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-surface-container-low rounded-full text-[10px] md:text-xs font-medium text-on-surface-variant">
                      <span className="material-symbols-outlined text-[14px] md:text-sm">{tag.icon}</span>{tag.text}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm">
                <h2 className="font-headline text-lg md:text-xl font-bold mb-4">About the Role</h2>
                <p className="text-on-surface-variant leading-relaxed text-sm md:text-base whitespace-pre-line">{internship.description}</p>
              </div>

              {internship.responsibilities.length > 0 && (
                <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm">
                  <h2 className="font-headline text-lg md:text-xl font-bold mb-4">Key Responsibilities</h2>
                  <ul className="space-y-3">{internship.responsibilities.map(r => <li key={r} className="flex items-start gap-3 text-sm md:text-base text-on-surface-variant"><span className="material-symbols-outlined text-secondary text-sm mt-1">check_circle</span>{r}</li>)}</ul>
                </div>
              )}

              {internship.requirements.length > 0 && (
                <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm">
                  <h2 className="font-headline text-lg md:text-xl font-bold mb-4">Requirements</h2>
                  <ul className="space-y-3">{internship.requirements.map(r => <li key={r} className="flex items-start gap-3 text-sm md:text-base text-on-surface-variant"><span className="material-symbols-outlined text-primary text-sm mt-1">arrow_right</span>{r}</li>)}</ul>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm lg:sticky lg:top-24">
                {applied ? (
                  <div className="text-center py-4">
                    <span className="material-symbols-outlined text-4xl text-secondary mb-2">check_circle</span>
                    <p className="font-bold text-on-surface">Application Submitted!</p>
                    <p className="text-sm text-on-surface-variant mt-1">Track it in your applications</p>
                    <Link href="/dashboard/student/applications" className="mt-4 block bg-surface-container py-2 rounded-full text-sm font-bold text-primary text-center hover:bg-surface-container-high transition-colors">View Applications</Link>
                  </div>
                ) : (
                  <>
                    <button onClick={() => setShowModal(true)} className="w-full py-4 bg-primary text-on-primary font-bold rounded-full shadow-lg shadow-primary/20 hover:-translate-y-0.5 active:scale-95 transition-all mb-4">Apply Now</button>
                    <button className="w-full py-3 bg-surface-container-low text-on-surface font-bold rounded-full hover:bg-surface-container transition-all mb-6 flex items-center justify-center gap-2">
                      <span className="material-symbols-outlined text-sm">bookmark</span>Save for Later
                    </button>
                  </>
                )}
                <div className="space-y-4 text-sm border-t pt-4">
                  <div className="flex justify-between"><span className="text-on-surface-variant">Posted</span><span className="font-bold">{internship.posted}</span></div>
                  <div className="flex justify-between"><span className="text-on-surface-variant">Applicants</span><span className="font-bold">{internship.applicants}</span></div>
                  <div className="flex justify-between"><span className="text-on-surface-variant">Stipend</span><span className="font-bold text-primary">{internship.stipend}</span></div>
                  <div className="flex justify-between"><span className="text-on-surface-variant">Duration</span><span className="font-bold">{internship.duration}</span></div>
                </div>
              </div>

              {internship.skills.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <h3 className="font-bold text-on-surface mb-3">Required Skills</h3>
                  <div className="flex flex-wrap gap-2">{internship.skills.map(s => <span key={s} className="px-3 py-1 bg-primary-container/20 text-primary text-[10px] md:text-xs font-bold rounded-full">{s}</span>)}</div>
                </div>
              )}

              {internship.perks.length > 0 && (
                <div className="bg-secondary-container/10 rounded-2xl p-6">
                  <h3 className="font-bold text-on-surface mb-3">Perks & Benefits</h3>
                  <ul className="space-y-2">{internship.perks.map(p => <li key={p} className="flex items-center gap-2 text-sm text-on-surface-variant"><span className="material-symbols-outlined text-secondary text-sm">check</span>{p}</li>)}</ul>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </main>
      <Footer />
    </>
  );
}
