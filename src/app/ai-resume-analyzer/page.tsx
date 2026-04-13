'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuthStore } from '@/store/auth-store';

interface Analysis {
  score: number;
  content_score: number;
  keywords_score: number;
  format_score: number;
  impact_score: number;
  strengths: string[];
  improvements: string[];
}

export default function AIResumeAnalyzerPage() {
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  
  const { firebaseUser, profile, initialized } = useAuthStore();
  
  // Show back to dashboard button if user is logged in
  const showBackToDashboard = firebaseUser && profile;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      setFile(selectedFile);
      setError('');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      if (droppedFile.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      setFile(droppedFile);
      setError('');
    }
  };

  const analyzeResume = async () => {
    if (!file) return;

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const res = await fetch('/api/ai/resume', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        setError(`Failed to analyze resume: ${res.statusText}`);
        setLoading(false);
        return;
      }

      const data = await res.json();

      if (data.analysis) {
        setAnalysis(data.analysis);
      } else if (data.error) {
        setError(data.error);
      }
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err instanceof Error ? err.message : 'Failed to analyze resume. Please try again.');
    }

    setLoading(false);
  };

  const resetAnalysis = () => {
    setFile(null);
    setAnalysis(null);
    setError('');
  };

  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 md:px-8 py-8 md:py-12 min-h-[calc(100vh-160px)]">
        {showBackToDashboard && (
          <button
            onClick={() => router.push('/dashboard/student')}
            className="mb-6 inline-flex items-center gap-2 text-primary hover:text-primary-dim font-medium transition-colors"
          >
            <span className="material-symbols-outlined text-lg">arrow_back</span>
            Back to Dashboard
          </button>
        )}
        <div className="mb-10 md:mb-12 text-center">
          <div className="inline-flex items-center gap-2 bg-primary-container/30 px-4 py-2 rounded-full text-xs md:text-sm font-semibold text-primary mb-4">
            <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>AI-Powered Analysis
          </div>
          <h1 className="font-headline text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight mb-2">Resume Analyzer</h1>
          <p className="text-on-surface-variant text-base md:text-lg max-w-xl mx-auto">Get instant AI-powered feedback to optimize your resume for top internships.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-error-container/20 text-error rounded-2xl text-center font-medium">
            {error}
          </div>
        )}

        {!analysis ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {/* Upload Area */}
            <div
              className={`bg-white rounded-2xl md:rounded-[2rem] p-8 md:p-12 shadow-sm border-2 border-dashed transition-colors text-center cursor-pointer ${
                file ? 'border-primary bg-primary-container/5' : 'border-primary-container hover:border-primary/50'
              }`}
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileChange}
                className="hidden"
              />

              {file ? (
                <>
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-primary-container/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <span className="material-symbols-outlined text-primary text-3xl md:text-4xl">description</span>
                  </div>
                  <h3 className="font-headline text-lg md:text-xl font-bold text-on-surface mb-2">{file.name}</h3>
                  <p className="text-on-surface-variant text-xs md:text-sm mb-6">{(file.size / 1024).toFixed(1)} KB</p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <button
                      onClick={(e) => { e.stopPropagation(); analyzeResume(); }}
                      disabled={loading}
                      className="w-full sm:w-auto bg-primary text-on-primary px-8 py-3 rounded-full font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform disabled:opacity-60 disabled:hover:scale-100"
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Analyzing...
                        </span>
                      ) : (
                        'Analyze Resume'
                      )}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); resetAnalysis(); }}
                      className="w-full sm:w-auto bg-surface-container text-on-surface px-8 py-3 rounded-full font-bold hover:bg-surface-container-high transition-colors"
                    >
                      Change File
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-primary-container/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <span className="material-symbols-outlined text-primary text-3xl md:text-4xl">upload_file</span>
                  </div>
                  <h3 className="font-headline text-lg md:text-xl font-bold text-on-surface mb-2">Upload Your Resume</h3>
                  <p className="text-on-surface-variant text-sm mb-6 max-w-md mx-auto">Drag and drop your PDF, DOC, or TXT file here, or click to browse. Max 5MB.</p>
                  <button className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform">Browse Files</button>
                </>
              )}
            </div>

            {/* How it works */}
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { icon: 'upload_file', title: 'Upload Resume', desc: 'Upload your resume in PDF, DOC, or TXT format' },
                { icon: 'auto_awesome', title: 'AI Analysis', desc: 'Our AI analyzes content, keywords, and impact' },
                { icon: 'insights', title: 'Get Insights', desc: 'Receive actionable feedback to improve' },
              ].map((step, i) => (
                <div key={step.title} className="text-center p-6">
                  <div className="w-12 h-12 bg-primary-container/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="material-symbols-outlined text-primary">{step.icon}</span>
                  </div>
                  <div className="text-xs font-bold text-primary mb-2">Step {i + 1}</div>
                  <h4 className="font-bold text-on-surface mb-1">{step.title}</h4>
                  <p className="text-sm text-on-surface-variant">{step.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            {/* Score Card */}
            <div className="bg-white rounded-[2rem] p-8 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-headline text-2xl font-bold">Analysis Results</h2>
                <span className={`px-4 py-2 text-sm font-bold rounded-full ${
                  analysis.score >= 80 ? 'bg-secondary-container text-on-secondary-container' :
                  analysis.score >= 60 ? 'bg-tertiary-container text-on-tertiary-container' :
                  'bg-error-container text-on-error-container'
                }`}>
                  Score: {analysis.score}/100
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { label: 'Content', score: analysis.content_score, color: 'text-primary' },
                  { label: 'Keywords', score: analysis.keywords_score, color: 'text-secondary' },
                  { label: 'Format', score: analysis.format_score, color: 'text-tertiary' },
                  { label: 'Impact', score: analysis.impact_score, color: 'text-primary-dim' },
                ].map((s) => (
                  <div key={s.label} className="text-center">
                    <div className="relative w-20 h-20 mx-auto mb-3">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.9155" className="fill-none stroke-surface-container-high stroke-[3]" />
                        <circle
                          cx="18" cy="18" r="15.9155"
                          className={`fill-none ${s.color.replace('text-', 'stroke-')} stroke-[3]`}
                          strokeDasharray={`${s.score} 100`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">{s.score}</span>
                    </div>
                    <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Suggestions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-secondary-container/10 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-secondary">thumb_up</span>
                  <h3 className="font-bold text-lg">Strengths</h3>
                </div>
                <ul className="space-y-3">
                  {analysis.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="material-symbols-outlined text-secondary text-sm mt-0.5">check</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-tertiary-container/10 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-tertiary">lightbulb</span>
                  <h3 className="font-bold text-lg">Areas for Improvement</h3>
                </div>
                <ul className="space-y-3">
                  {analysis.improvements.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="material-symbols-outlined text-tertiary text-sm mt-0.5">arrow_right</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <button onClick={resetAnalysis} className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
                Analyze Another Resume
              </button>
            </div>
          </motion.div>
        )}
      </main>
      <Footer />
    </>
  );
}
