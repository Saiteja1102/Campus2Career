'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/auth-store';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import DashboardTopBar from '@/components/layout/DashboardTopBar';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

const suggestions = [
  'Review my resume for product design roles',
  'What skills should I learn for UX?',
  'Help me prepare for a design interview',
  'How do I write a strong cover letter?',
];

export default function AICareerAssistantPage() {
  const router = useRouter();
  const { firebaseUser, profile, initialized } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: "Hello! 👋 I'm your AI Career Curator. I can help you with resume optimization, career pathing, interview prep, and skill recommendations. What would you like to work on today?",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Protect route
  useEffect(() => {
    if (initialized && !firebaseUser) {
      router.push('/login');
    }
  }, [firebaseUser, initialized, router]);

  // Auto-scroll to bottom
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    inputRef.current?.focus();
    const newMessages: Message[] = [...messages, { role: 'user', text: userMsg }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, history: messages }),
      });
      const data = await res.json();
      setMessages([
        ...newMessages,
        { role: 'assistant', text: data.reply || data.error || 'Sorry, I could not process that request.' },
      ]);
    } catch {
      setMessages([
        ...newMessages,
        { role: 'assistant', text: "I'm having trouble connecting to the AI service. Please check your Gemini API key in .env.local." },
      ]);
    }
    setLoading(false);
  };

  const userName = profile?.full_name || 'User';
  const userRole = profile?.role || 'student';

  return (
    <div className="h-screen bg-surface flex overflow-hidden">
      {/* Sidebar */}
      <DashboardSidebar
        role={userRole}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main area */}
      <main className="flex-1 flex flex-col min-w-0 lg:ml-64 h-screen overflow-hidden">
        {/* Top Bar */}
        <DashboardTopBar
          userName={userName}
          userSubtitle={profile?.role || 'Campus2Career'}
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        {/* Chat area — fills remaining height */}
        <div className="flex-1 flex flex-col min-h-0 max-w-3xl w-full mx-auto px-3 sm:px-6 pb-4">
          {/* Header */}
          <div className="text-center py-4 sm:py-6 flex-shrink-0">
            <div className="inline-flex items-center gap-2 bg-primary-container/30 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-primary mb-2">
              <span
                className="material-symbols-outlined text-base sm:text-lg"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                auto_awesome
              </span>
              AI-Powered
            </div>
            <h1 className="font-headline text-xl sm:text-3xl font-extrabold text-on-surface">
              Career Assistant
            </h1>
            <p className="text-on-surface-variant text-xs sm:text-sm mt-1">
              Ask me anything about internships, skills, or your career path.
            </p>
          </div>

          {/* Messages scroll area */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto space-y-4 sm:space-y-6 px-1 pb-2"
          >
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'items-start gap-2 sm:gap-3'}`}
              >
                {m.role === 'assistant' && (
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-primary to-primary-dim flex items-center justify-center shrink-0 shadow-md shadow-primary/20 mt-0.5">
                    <span className="material-symbols-outlined text-white text-base sm:text-xl">auto_awesome</span>
                  </div>
                )}
                <div
                  className={`max-w-[85%] sm:max-w-[75%] px-4 py-3 sm:p-5 rounded-2xl ${
                    m.role === 'user'
                      ? 'bg-primary text-white rounded-br-sm'
                      : 'bg-white text-slate-900 rounded-bl-sm shadow-sm border border-slate-50'
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.text}</p>
                </div>
              </motion.div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="flex items-start gap-2 sm:gap-3">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-primary to-primary-dim flex items-center justify-center shrink-0 shadow-md shadow-primary/20">
                  <span className="material-symbols-outlined text-white text-base sm:text-xl animate-pulse">auto_awesome</span>
                </div>
                <div className="bg-white px-5 py-4 rounded-2xl rounded-bl-sm shadow-sm border border-slate-50">
                  <div className="flex gap-1.5 items-center h-4">
                    {[0, 0.15, 0.3].map((delay, idx) => (
                      <div
                        key={idx}
                        className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"
                        style={{ animationDelay: `${delay}s` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Suggestion chips — only on first message */}
          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 mb-3 justify-center flex-shrink-0">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => { setInput(s); inputRef.current?.focus(); }}
                  className="px-3 py-1.5 bg-white rounded-full text-xs font-semibold text-on-surface-variant border border-outline-variant/20 hover:bg-primary-container/20 hover:text-primary hover:border-primary/20 transition-all shadow-sm"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input bar — pinned at bottom */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-100 flex items-center gap-2 sm:gap-3 p-2 sm:p-3 flex-shrink-0">
            <input
              ref={inputRef}
              className="flex-1 border-none text-sm focus:ring-0 focus:outline-none pl-2 min-w-0 bg-transparent placeholder:text-slate-400"
              placeholder="Ask me anything about your career..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={loading}
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="p-2.5 sm:p-3 bg-primary text-white rounded-xl shadow-md shadow-primary/20 hover:bg-primary-dim hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100 flex-shrink-0"
            >
              <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
