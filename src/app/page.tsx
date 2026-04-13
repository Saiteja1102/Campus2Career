'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { ROUTES } from '@/lib/constants';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const } },
};

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        {/* ── Hero Section ──────────────────────────── */}
        <section className="relative overflow-hidden pt-24 pb-32 px-8">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              className="space-y-8 relative z-10"
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
            >
              <motion.span
                variants={fadeUp}
                custom={0}
                className="inline-block px-4 py-1.5 rounded-full bg-secondary-container text-on-secondary-fixed-variant text-sm font-bold tracking-wide uppercase"
              >
                AI-Powered Career Growth
              </motion.span>
              <motion.h1
                variants={fadeUp}
                custom={1}
                className="text-5xl md:text-7xl font-extrabold font-headline leading-[1.1] tracking-tight text-on-surface"
              >
                From <span className="text-gradient-primary">Campus</span> to{' '}
                <span className="text-gradient-primary">Career</span> – Simplified
              </motion.h1>
              <motion.p
                variants={fadeUp}
                custom={2}
                className="text-xl text-on-surface-variant max-w-xl leading-relaxed"
              >
                The bridge between academic excellence and professional success. Curate
                your journey with AI-matching, industry mentorship, and skill-building labs.
              </motion.p>
              <motion.div variants={fadeUp} custom={3} className="flex flex-wrap gap-4 pt-4">
                <Link
                  href={ROUTES.SIGNUP}
                  className="bg-primary text-on-primary px-8 py-4 rounded-full font-bold text-lg hover:scale-105 transition-all bg-glow-primary active:scale-95"
                >
                  Get Started Free
                </Link>
                <Link
                  href={ROUTES.INTERNSHIP_MARKETPLACE}
                  className="bg-surface-container-highest text-on-surface px-8 py-4 rounded-full font-bold text-lg hover:bg-surface-variant transition-all active:scale-95"
                >
                  Explore Internships
                </Link>
              </motion.div>
            </motion.div>

            <motion.div
              className="relative"
              initial="hidden"
              animate="visible"
              variants={scaleIn}
            >
              {/* Floating Glow Orbs */}
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-primary-container/30 rounded-full blur-3xl" />
              <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-secondary-container/30 rounded-full blur-3xl" />
              <div className="relative z-10 rounded-[2rem] overflow-hidden shadow-2xl shadow-primary/10">
                <img
                  alt="Student transitioning to professional career"
                  className="w-full h-auto object-cover aspect-[4/5]"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBgRtP9nh6XbBxKtz-3mOccQNCTK3V60vsllpKxetjCuQVJWO1V_JIqStxW50A_tH28jdyrI4Q1HBxbuduH2Az0FeWAQv6gZhXI1bl0xEVCaK81ynlPGxf2hrGjqWIcwCdiQX_oa3Y_V2skNBUd6Z9miymOMP2IBnAzNrvPhAIg6jtGhhaF3V5xdHOuV70-M6acZt5qNvGXqLil_Sidqy_HC4pP26LCF4LtytTGbLW6Ev24blUajau943T_VXx2Jcp2oGOnlxr0rY4"
                />
                {/* Floating Glass Card */}
                <motion.div
                  className="absolute bottom-8 left-8 glass-card p-6 rounded-2xl border border-white/40 shadow-xl max-w-xs"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1, duration: 0.6 }}
                >
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-white">auto_awesome</span>
                    </div>
                    <span className="font-bold text-teal-900">AI Match: 98%</span>
                  </div>
                  <p className="text-sm text-slate-700">
                    Matched with: Senior UX Designer Intern at Innovate Corp
                  </p>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── Features Bento Grid ──────────────────── */}
        <section className="py-24 bg-surface-container-low px-8">
          <div className="max-w-7xl mx-auto">
            <motion.div
              className="text-center mb-16 space-y-4"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={fadeUp}
              custom={0}
            >
              <h2 className="text-4xl font-extrabold font-headline text-on-surface">
                Precision Crafted Tools
              </h2>
              <p className="text-on-surface-variant max-w-2xl mx-auto">
                Skip the generic job boards. Access a curated ecosystem designed for the
                modern graduate.
              </p>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* AI Matching */}
              <motion.div
                className="md:col-span-8 bg-surface-container-lowest p-10 rounded-[2rem] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden relative group"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={0}
              >
                <div className="max-w-md">
                  <div className="w-14 h-14 rounded-2xl bg-primary-container text-on-primary-container flex items-center justify-center mb-6">
                    <span className="material-symbols-outlined text-3xl">psychology</span>
                  </div>
                  <h3 className="text-3xl font-bold mb-4">AI Matching Engine</h3>
                  <p className="text-on-surface-variant text-lg leading-relaxed">
                    Our neural network analyzes your coursework, projects, and soft skills to
                    find roles where you won&apos;t just fit—you&apos;ll thrive.
                  </p>
                </div>
                <img
                  alt="AI matching visualization"
                  className="absolute right-0 bottom-0 w-1/2 opacity-20 group-hover:opacity-40 transition-opacity pointer-events-none"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDIJkJ_mJp--cyTCDnoJ2-BCzlFceWxJkr-65eQU86O64fsGAw5JocvAsRLVMBwdtLvoI8iXppraB2y92RsvpGc09HtR4cNrDBV7XXaFFr7HhVMVT8LPlfkOLi86r-i7hmyUfob5fk2MXz8V9fTLfC1sJIo48cWhEwLmMp7TSsp3oL223Zq7vTq6GtrT31X-8TYwsaxfGATzrV6p6tr4gYCchxkz0TBRT6Jdw_AKHQCyqwSJbdS2qbRBnrJPt0LWQkl_zJ9ZqI5iUM"
                />
              </motion.div>

              {/* Skill Lab */}
              <motion.div
                className="md:col-span-4 bg-secondary text-on-secondary p-10 rounded-[2rem] shadow-sm flex flex-col justify-between"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={1}
              >
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center mb-6">
                    <span className="material-symbols-outlined text-3xl">terminal</span>
                  </div>
                  <h3 className="text-3xl font-bold mb-4">Skill Lab</h3>
                  <p className="text-on-secondary/80 text-lg">
                    Interactive environments to polish your coding, design, and business acumen.
                  </p>
                </div>
                <div className="mt-8">
                  <span className="text-xs font-bold uppercase tracking-widest block mb-2 opacity-60">
                    Trending Lab
                  </span>
                  <div className="p-3 bg-white/10 rounded-xl flex items-center justify-between">
                    <span className="font-medium">React.js Advanced</span>
                    <span className="material-symbols-outlined">arrow_forward</span>
                  </div>
                </div>
              </motion.div>

              {/* Mentorship */}
              <motion.div
                className="md:col-span-4 bg-surface-container-lowest p-10 rounded-[2rem] shadow-sm border border-transparent hover:border-outline-variant/20 transition-all"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={2}
              >
                <div className="w-14 h-14 rounded-2xl bg-tertiary-container text-on-tertiary-container flex items-center justify-center mb-6">
                  <span className="material-symbols-outlined text-3xl">groups</span>
                </div>
                <h3 className="text-2xl font-bold mb-4">Mentorship</h3>
                <p className="text-on-surface-variant">
                  Connect with alumni and industry veterans from Fortune 500 companies for
                  1-on-1 guidance.
                </p>
              </motion.div>

              {/* Global Network */}
              <motion.div
                className="md:col-span-8 bg-gradient-to-br from-primary to-primary-dim text-white p-10 rounded-[2rem] shadow-lg flex flex-col md:flex-row items-center gap-10"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={3}
              >
                <div className="flex-1">
                  <h3 className="text-3xl font-bold mb-4">A Global Network</h3>
                  <p className="text-primary-container text-lg">
                    Join a community of over 50k+ students and 2k+ certified employers across
                    12 countries.
                  </p>
                  <div className="flex -space-x-4 mt-8">
                    <img
                      alt="User"
                      className="w-12 h-12 rounded-full border-4 border-primary"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuD_ZPXffJFeDtWhW24f7vy1oo_K9HVDHMp38GHbI6WglG9kFGwSr4M9EggHW-3ZBYU_8qvlbd-DdYMRjNONKC9GkvYRDoxP8B5eGE82vcwrJ09qDrPVbG6aTK6_Bfw6GL_PrwJdFS3kkZ2YIYCAuPJ5l0qD6IVfeZxhsYJDFbSZFsqutsO_hNgEBMl8dscbfDxFd5IjiOuNbHzoeFBlpL8h3MECJOZ7NDMQQ4bkWyZ2e0pgK8E-q0FIUjbPmzghd1_CNAIpGO1pHaw"
                    />
                    <img
                      alt="User"
                      className="w-12 h-12 rounded-full border-4 border-primary"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuAttiKZLpesdxkeYh2KJwyfuAt1eZAOuH3Z8MtJeKSc37m8AeZYgEfzvQx4smUjRGvoMqPPZ-UkaHahR2Ef9ZNRltZMi5YZ9jKPR90WSkUFLpEx7o2UTFnKqJrHMSfsdpNe1GeO16FwT8yQc5M-rU6vYKDVsi0zZPWu0czwu2CmR0VHtrpVMaog46QgvNjFMNkEcveLAzjKfeqRm7RMKY_T4phh8yjUIGIzJaHtI32CzoTuAxYkKis5qh-rinTEZapU0-IHS4stt1Y"
                    />
                    <img
                      alt="User"
                      className="w-12 h-12 rounded-full border-4 border-primary"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDa4kOD0CiUqQlDGLC87BXJyjMOAM-441XUKD-d9E3TrBLX61-76yUmRba626i8eltkAw72siGXVmCwhHGRn01M82KeLwK73_Ko9aM2xPvaXf-Nkzwvbas1AYlJ5576yfKEL3gSjzTtk_DweA88HEfJR56tPEmfCZHp9iVffpS5v3aYaQ7nkvLAJ1NNACWF9rOrhn78qlVqFcrTUIx0Ucy51oPXfhM52uBqwLYKL64DZdvOnNHyr9LjMapdSz7UvNgSWi5xZpRCSfg"
                    />
                    <div className="w-12 h-12 rounded-full border-4 border-primary bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-sm">
                      +2k
                    </div>
                  </div>
                </div>
                <div className="hidden lg:block w-48 h-48 bg-white/10 rounded-full blur-2xl" />
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── How It Works ─────────────────────────── */}
        <section className="py-24 px-8 overflow-hidden">
          <div className="max-w-7xl mx-auto relative">
            <motion.div
              className="text-center mb-24"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={0}
            >
              <h2 className="text-4xl font-extrabold font-headline text-on-surface">
                The Journey to Career-Ready
              </h2>
            </motion.div>
            <div className="relative grid md:grid-cols-3 gap-12 z-10">
              {[
                { icon: 'search', title: 'Find', desc: 'Our AI scans thousands of listings to present only the ones that match your unique trajectory.' },
                { icon: 'send', title: 'Apply', desc: 'One-click applications with AI-optimized resumes that speak the language of recruiters.' },
                { icon: 'celebration', title: 'Get Hired', desc: 'Master your interviews with AI-simulated practice and step into your dream role.', highlight: true },
              ].map((step, i) => (
                <motion.div
                  key={step.title}
                  className="flex flex-col items-center text-center group"
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  custom={i}
                >
                  <div
                    className={`w-24 h-24 rounded-full ${
                      step.highlight ? 'bg-primary shadow-2xl' : 'bg-white shadow-xl border border-outline-variant/10'
                    } flex items-center justify-center mb-8 group-hover:scale-110 transition-transform`}
                  >
                    <span
                      className={`material-symbols-outlined text-4xl ${
                        step.highlight ? 'text-white' : 'text-primary'
                      }`}
                    >
                      {step.icon}
                    </span>
                  </div>
                  <h4 className="text-2xl font-bold mb-4">{step.title}</h4>
                  <p className="text-on-surface-variant">{step.desc}</p>
                </motion.div>
              ))}
              <div className="hidden md:block absolute top-12 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/10 to-transparent -z-10" />
            </div>
          </div>
        </section>

        {/* ── Testimonials ─────────────────────────── */}
        <section className="py-24 bg-surface-container-low px-8">
          <div className="max-w-7xl mx-auto">
            <motion.div
              className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={0}
            >
              <div className="max-w-2xl">
                <h2 className="text-4xl font-extrabold font-headline text-on-surface mb-6">
                  Voices of Success
                </h2>
                <p className="text-on-surface-variant text-lg">
                  See how Campus2Career is rewriting the first chapter of careers everywhere.
                </p>
              </div>
            </motion.div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  quote: 'The Skill Lab projects were exactly what my recruiter at Google asked about. It felt like I had a secret advantage.',
                  name: 'Sarah Jenkins',
                  role: 'Software Intern @ Google',
                  img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD8dkN5g7ZkXWMDVWDILQA62i04A-2ltS75sI9TH6oQcnDZR5M8FZJcPxvqzwrx6Ii77UG9ochmtbJ-q6bFTV3MWgeQXFSKcP7DdrfXXgYfvPOrP_xXMqdJA-ranKGHU4V4bEQd925u8FjFysjIn1pQrZCNejVtUGtiBgKa12yRIlwhPoUyYaVhdkQbSLQceXCqTbx0e7JFKwlgFaSOX7VaKl09N7Wb02BPnBO-Pei35VtTRmsyxPfxxAwtXtEk0rDNQ5eNn_4dvv4',
                },
                {
                  quote: 'I was struggling to find marketing roles that fit my background. Campus2Career\'s AI found the perfect match in two days.',
                  name: 'Marcus Chen',
                  role: 'Growth Associate @ Shopify',
                  img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCsNmNVE0yE3ynig3gMECfagoaIkyL1x99HZ_vFqlHHg2G96aJiKP2th-ZWwTNDgyYK5mY34nDL7OgzEh0CbRaZEJoPbkeZyNzq3rNwUbnglWLkvPGqf3x-zlApad7ue-5_0P7gXdDHdJ-SubBhyQeAD84ez7ffsexiDYE8zkhRRO3fp67mO3R5cDSqyaC3yVaGECS97vJkYbz19n42EYDuGFlduJ3nxuULT1coWN6H8RgmHiWbYEm-df75sK7vRp_VoRv3aJ81UeE',
                },
                {
                  quote: 'The mentorship network is incredible. I spoke with a VP who gave me career advice that changed my entire outlook.',
                  name: 'Lila Moreno',
                  role: 'Data Analyst @ Meta',
                  img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCpANeBVU0nbSnyLpg9Mh0pO7pPDtVctPhHE3p79PVfXkAyDXTfDUYzY9iQIUPkxjChho5gcA0AmE3GU264F4_wmxMnwNwBbCFUxwKlMN_aDYbqmqC5MULdjEiEKCpvjWwLmpp3rw1-NhwTawyhQeMU3-QRskF03FyfEa7uvrXrKedcRFgexjMfS9OYRUnVFU3QprhXh98cQtujhkdgcY_fjlH3wi2Mg4zh4lhLN9LvFX1WzJl3Zy9lT_AwKy5T7CDud4d7y4r8KbE',
                },
              ].map((t, i) => (
                <motion.div
                  key={t.name}
                  className="bg-surface-container-lowest p-8 rounded-[2rem] shadow-sm hover:shadow-md transition-shadow"
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  custom={i}
                >
                  <div className="flex gap-1 text-primary-fixed-dim mb-6">
                    {[...Array(5)].map((_, j) => (
                      <span
                        key={j}
                        className="material-symbols-outlined"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <p className="text-on-surface text-lg italic mb-8">&quot;{t.quote}&quot;</p>
                  <div className="flex items-center gap-4">
                    <img alt={t.name} className="w-12 h-12 rounded-full object-cover" src={t.img} />
                    <div>
                      <h5 className="font-bold">{t.name}</h5>
                      <p className="text-sm text-on-surface-variant">{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA Section ──────────────────────────── */}
        <section className="py-24 md:py-32 px-4 md:px-8">
          <motion.div
            className="max-w-5xl mx-auto bg-primary rounded-[2rem] md:rounded-[3rem] p-8 md:p-16 text-center text-white relative overflow-hidden shadow-2xl"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={scaleIn}
          >
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/10 to-transparent" />
            <div className="relative z-10 space-y-6 md:space-y-8">
              <h2 className="text-3xl md:text-5xl font-extrabold font-headline leading-tight">
                Ready to start your curator journey?
              </h2>
              <p className="text-lg md:text-xl text-primary-container max-w-2xl mx-auto">
                Join thousands of students who have already bridged the gap between their
                education and their dreams.
              </p>
              <div className="pt-4 md:pt-8">
                <Link
                  href={ROUTES.SIGNUP}
                  className="bg-white text-primary px-8 py-4 md:px-12 md:py-5 rounded-full font-bold text-lg md:text-xl hover:scale-105 transition-all shadow-xl active:scale-95 inline-block"
                >
                  Launch Your Career Now
                </Link>
              </div>
            </div>
          </motion.div>
        </section>
      </main>
      <Footer />
    </>
  );
}
