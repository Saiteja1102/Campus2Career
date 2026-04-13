'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Types ────────────────────────────────────────────────────────────────────
interface MCQOption {
  A: string;
  B: string;
  C: string;
  D: string;
}

interface Question {
  id: number;
  question: string;
  options: MCQOption;
  correct: keyof MCQOption;
  explanation: string;
}

interface SkillTopic {
  id: string;
  name: string;
  icon: string;
  color: string;
  gradient: string;
  category: string;
  description: string;
}

type Phase = 'select' | 'loading' | 'exam' | 'results' | 'unlocked';

// ─── Skill Topics ─────────────────────────────────────────────────────────────
const SKILL_TOPICS: SkillTopic[] = [
  { id: 'python', name: 'Python Programming', icon: 'code', color: '#3B82F6', gradient: 'from-blue-500 to-cyan-500', category: 'Programming', description: 'Core Python, OOP, data structures & algorithms' },
  { id: 'javascript', name: 'JavaScript / TypeScript', icon: 'javascript', color: '#F59E0B', gradient: 'from-yellow-400 to-orange-500', category: 'Programming', description: 'ES6+, async/await, TypeScript fundamentals' },
  { id: 'react', name: 'React & Next.js', icon: 'web', color: '#06B6D4', gradient: 'from-cyan-400 to-blue-600', category: 'Frontend', description: 'Component patterns, hooks, state management' },
  { id: 'sql', name: 'SQL & Databases', icon: 'storage', color: '#8B5CF6', gradient: 'from-violet-500 to-purple-600', category: 'Database', description: 'Queries, joins, indexing, normalization' },
  { id: 'machine-learning', name: 'Machine Learning', icon: 'psychology', color: '#EC4899', gradient: 'from-pink-500 to-rose-600', category: 'AI/ML', description: 'Supervised, unsupervised, model evaluation' },
  { id: 'system-design', name: 'System Design', icon: 'architecture', color: '#10B981', gradient: 'from-emerald-500 to-teal-600', category: 'Engineering', description: 'Scalability, microservices, distributed systems' },
  { id: 'data-structures', name: 'Data Structures & Algorithms', icon: 'account_tree', color: '#F97316', gradient: 'from-orange-500 to-red-500', category: 'CS Fundamentals', description: 'Arrays, trees, graphs, complexity analysis' },
  { id: 'cloud-computing', name: 'Cloud Computing (AWS)', icon: 'cloud', color: '#6366F1', gradient: 'from-indigo-500 to-violet-600', category: 'DevOps', description: 'EC2, S3, Lambda, cloud architecture' },
  { id: 'ui-ux-design', name: 'UI/UX Design', icon: 'palette', color: '#14B8A6', gradient: 'from-teal-400 to-emerald-500', category: 'Design', description: 'Design principles, usability, Figma workflows' },
  { id: 'digital-marketing', name: 'Digital Marketing', icon: 'trending_up', color: '#EF4444', gradient: 'from-red-500 to-orange-500', category: 'Marketing', description: 'SEO, analytics, content strategy, campaigns' },
  { id: 'product-management', name: 'Product Management', icon: 'inventory_2', color: '#8B5CF6', gradient: 'from-purple-500 to-pink-600', category: 'Business', description: 'Roadmaps, Agile, user research, metrics' },
  { id: 'cybersecurity', name: 'Cybersecurity Fundamentals', icon: 'security', color: '#0EA5E9', gradient: 'from-sky-500 to-blue-700', category: 'Security', description: 'Threats, encryption, ethical hacking basics' },
];

// Grade calculation
function getGrade(percentage: number): { grade: string; label: string; color: string; bgColor: string } {
  if (percentage >= 90) return { grade: 'A+', label: 'Outstanding', color: '#10B981', bgColor: 'bg-emerald-50' };
  if (percentage >= 80) return { grade: 'A', label: 'Excellent', color: '#3B82F6', bgColor: 'bg-blue-50' };
  if (percentage >= 70) return { grade: 'B+', label: 'Very Good', color: '#6366F1', bgColor: 'bg-indigo-50' };
  if (percentage >= 60) return { grade: 'B', label: 'Good', color: '#8B5CF6', bgColor: 'bg-violet-50' };
  if (percentage >= 50) return { grade: 'C', label: 'Satisfactory', color: '#F59E0B', bgColor: 'bg-amber-50' };
  return { grade: 'F', label: 'Needs Improvement', color: '#EF4444', bgColor: 'bg-red-50' };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TopicCard({ topic, onSelect, isUnlocked }: { topic: SkillTopic; onSelect: () => void; isUnlocked: boolean }) {
  return (
    <motion.button
      onClick={onSelect}
      whileHover={{ scale: 1.03, y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="relative w-full text-left bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-lg hover:border-transparent transition-all duration-300 overflow-hidden group"
    >
      {/* Gradient top bar */}
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${topic.gradient} opacity-70 group-hover:opacity-100 transition-opacity`} />

      {isUnlocked && (
        <div className="absolute top-3 right-3 flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
          <span className="material-symbols-outlined text-emerald-600 text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
          <span className="text-emerald-700 text-[10px] font-bold">Unlocked</span>
        </div>
      )}

      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 mt-2"
        style={{ backgroundColor: topic.color + '20' }}
      >
        <span className="material-symbols-outlined text-2xl" style={{ color: topic.color }}>
          {topic.icon}
        </span>
      </div>

      <span className="text-[10px] font-bold uppercase tracking-widest mb-1 block" style={{ color: topic.color }}>
        {topic.category}
      </span>
      <h3 className="font-bold text-slate-800 text-sm mb-1">{topic.name}</h3>
      <p className="text-slate-400 text-xs leading-relaxed">{topic.description}</p>

      <div className="flex items-center gap-1 mt-4 text-[11px] font-semibold" style={{ color: topic.color }}>
        <span className="material-symbols-outlined text-base">quiz</span>
        {isUnlocked ? 'Retake Assessment' : 'Start Assessment'}
      </div>
    </motion.button>
  );
}

function ProgressBar({ current, total }: { current: number; total: number }) {
  const progress = ((current) / total) * 100;
  return (
    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500"
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      />
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function SkillLabPage() {
  const [phase, setPhase] = useState<Phase>('select');
  const [selectedTopic, setSelectedTopic] = useState<SkillTopic | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, keyof MCQOption>>({});
  const [selectedOption, setSelectedOption] = useState<keyof MCQOption | null>(null);
  const [answered, setAnswered] = useState(false);
  const [loadingError, setLoadingError] = useState('');
  const [unlockedSkills, setUnlockedSkills] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter topics
  const filteredTopics = SKILL_TOPICS.filter(
    t =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group by category
  const categories = Array.from(new Set(filteredTopics.map(t => t.category)));

  const startAssessment = useCallback(async (topic: SkillTopic) => {
    setSelectedTopic(topic);
    setPhase('loading');
    setLoadingError('');
    setUserAnswers({});
    setSelectedOption(null);
    setAnswered(false);
    setCurrentQ(0);

    try {
      const res = await fetch('/api/ai/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topic.name }),
      });
      const data = await res.json();
      if (!data.questions || data.questions.length === 0) {
        throw new Error('No questions returned');
      }
      setQuestions(data.questions);
      setPhase('exam');
    } catch (err) {
      console.error(err);
      setLoadingError('Failed to generate questions. Please check your internet and try again.');
      setPhase('select');
    }
  }, []);

  const handleOptionSelect = (option: keyof MCQOption) => {
    if (answered) return;
    setSelectedOption(option);
    setAnswered(true);
    setUserAnswers(prev => ({ ...prev, [currentQ]: option }));
  };

  const handleNext = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(prev => prev + 1);
      setSelectedOption(null);
      setAnswered(false);
    } else {
      // Finish exam
      setPhase('results');
    }
  };

  // Calculate score
  const score = questions.reduce((acc, q, i) => acc + (userAnswers[i] === q.correct ? 1 : 0), 0);
  const percentage = Math.round((score / questions.length) * 100);
  const passed = percentage >= 50;
  const gradeInfo = getGrade(percentage);

  const handleUnlockSkill = () => {
    if (selectedTopic && passed) {
      setUnlockedSkills(prev =>
        prev.includes(selectedTopic.id) ? prev : [...prev, selectedTopic.id]
      );
      setPhase('unlocked');
    }
  };

  const handleRetry = () => {
    if (selectedTopic) {
      startAssessment(selectedTopic);
    }
  };

  const q = questions[currentQ];
  const isCorrect = selectedOption === q?.correct;

  return (
    <div className="min-h-full">
      <AnimatePresence mode="wait">
        {/* ── SELECT TOPIC ─────────────────────────────────────────── */}
        {phase === 'select' && (
          <motion.div
            key="select"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.4 }}
          >
            {/* Header */}
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-3"
                style={{ backgroundColor: '#6366F120', color: '#6366F1' }}>
                <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                AI-Powered Assessments
              </div>
              <h1 className="font-headline text-4xl font-extrabold text-slate-900 tracking-tight mb-2">Skill Lab</h1>
              <p className="text-slate-500 text-lg max-w-xl">
                Take an AI-generated 10-question MCQ exam. Score 50%+ to unlock your skill badge and add it to your profile.
              </p>
            </div>

            {/* Stats bar */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { icon: 'quiz', label: 'Questions per exam', value: '10 MCQs', color: '#6366F1' },
                { icon: 'timer', label: 'Pass threshold', value: '≥ 50%', color: '#10B981' },
                { icon: 'verified', label: 'Skills unlocked', value: `${unlockedSkills.length}/${SKILL_TOPICS.length}`, color: '#F59E0B' },
              ].map(stat => (
                <div key={stat.label} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: stat.color + '15' }}>
                    <span className="material-symbols-outlined text-xl" style={{ color: stat.color, fontVariationSettings: "'FILL' 1" }}>{stat.icon}</span>
                  </div>
                  <div>
                    <div className="font-bold text-slate-800">{stat.value}</div>
                    <div className="text-xs text-slate-400">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Error banner */}
            {loadingError && (
              <div className="mb-6 flex items-center gap-3 bg-red-50 border border-red-200 rounded-2xl px-5 py-4">
                <span className="material-symbols-outlined text-red-500">error</span>
                <p className="text-red-700 text-sm font-medium">{loadingError}</p>
              </div>
            )}

            {/* Search */}
            <div className="relative mb-6">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl">search</span>
              <input
                type="text"
                placeholder="Search skills or categories..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400/50 focus:border-indigo-400 transition-all shadow-sm"
              />
            </div>

            {/* Topics grid by category */}
            {categories.map(cat => (
              <div key={cat} className="mb-8">
                <h2 className="font-bold text-slate-500 text-xs uppercase tracking-widest mb-4 flex items-center gap-2">
                  <span className="w-6 h-px bg-slate-200 inline-block" />
                  {cat}
                  <span className="w-6 h-px bg-slate-200 inline-block" />
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredTopics
                    .filter(t => t.category === cat)
                    .map(topic => (
                      <TopicCard
                        key={topic.id}
                        topic={topic}
                        onSelect={() => startAssessment(topic)}
                        isUnlocked={unlockedSkills.includes(topic.id)}
                      />
                    ))}
                </div>
              </div>
            ))}

            {filteredTopics.length === 0 && (
              <div className="py-16 text-center text-slate-400">
                <span className="material-symbols-outlined text-5xl mb-3 block">search_off</span>
                <p className="font-semibold text-lg">No topics match &quot;{searchQuery}&quot;</p>
              </div>
            )}
          </motion.div>
        )}

        {/* ── LOADING ──────────────────────────────────────────────── */}
        {phase === 'loading' && selectedTopic && (
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center justify-center min-h-[60vh] text-center"
          >
            <div className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${selectedTopic.gradient} flex items-center justify-center mb-6 shadow-2xl shadow-indigo-200`}>
              <motion.span
                className="material-symbols-outlined text-white text-4xl"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
              >
                auto_awesome
              </motion.span>
            </div>
            <h2 className="font-headline text-2xl font-extrabold text-slate-800 mb-2">
              Generating Your Exam
            </h2>
            <p className="text-slate-500 mb-1">Topic: <span className="font-bold text-indigo-600">{selectedTopic.name}</span></p>
            <p className="text-slate-400 text-sm mb-8">Gemini AI is crafting 10 tailored questions for you...</p>

            <div className="w-64 h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                className={`h-full bg-gradient-to-r ${selectedTopic.gradient} rounded-full`}
                animate={{ width: ['0%', '90%'] }}
                transition={{ duration: 4, ease: 'easeOut' }}
              />
            </div>
          </motion.div>
        )}

        {/* ── EXAM ─────────────────────────────────────────────────── */}
        {phase === 'exam' && q && selectedTopic && (
          <motion.div
            key="exam"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35 }}
            className="max-w-2xl mx-auto"
          >
            {/* Exam header */}
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => setPhase('select')}
                className="flex items-center gap-1 text-slate-500 text-sm hover:text-slate-800 transition-colors"
              >
                <span className="material-symbols-outlined text-lg">arrow_back</span>
                Back
              </button>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${selectedTopic.gradient} flex items-center justify-center`}>
                  <span className="material-symbols-outlined text-white text-base">{selectedTopic.icon}</span>
                </div>
                <span className="font-bold text-slate-700 text-sm">{selectedTopic.name}</span>
              </div>
              <span className="text-sm font-bold text-slate-500">
                {currentQ + 1} <span className="text-slate-300">/</span> {questions.length}
              </span>
            </div>

            {/* Progress */}
            <ProgressBar current={currentQ} total={questions.length} />

            {/* Question card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQ}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.3 }}
                className="mt-6"
              >
                {/* Q number badge + question */}
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 mb-5">
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold mb-5 bg-gradient-to-r ${selectedTopic.gradient} text-white`}>
                    Question {currentQ + 1} of {questions.length}
                  </div>
                  <p className="text-slate-800 font-semibold text-lg leading-relaxed">{q.question}</p>
                </div>

                {/* Options */}
                <div className="space-y-3">
                  {(['A', 'B', 'C', 'D'] as (keyof MCQOption)[]).map(opt => {
                    const isSelected = selectedOption === opt;
                    const isCorrectOpt = opt === q.correct;
                    let stateStyle = 'bg-white border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 cursor-pointer';
                    if (answered) {
                      if (isCorrectOpt) stateStyle = 'bg-emerald-50 border-emerald-400 cursor-default';
                      else if (isSelected && !isCorrectOpt) stateStyle = 'bg-red-50 border-red-400 cursor-default';
                      else stateStyle = 'bg-slate-50 border-slate-100 cursor-default opacity-60';
                    }

                    return (
                      <motion.button
                        key={opt}
                        whileHover={answered ? {} : { scale: 1.01 }}
                        whileTap={answered ? {} : { scale: 0.99 }}
                        onClick={() => handleOptionSelect(opt)}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all duration-200 text-left ${stateStyle}`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center text-sm font-extrabold transition-all ${
                            answered && isCorrectOpt
                              ? 'bg-emerald-500 text-white'
                              : answered && isSelected && !isCorrectOpt
                              ? 'bg-red-500 text-white'
                              : isSelected
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {answered && isCorrectOpt ? (
                            <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                          ) : answered && isSelected && !isCorrectOpt ? (
                            <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>close</span>
                          ) : (
                            opt
                          )}
                        </div>
                        <span className={`text-sm font-medium leading-relaxed ${answered && isCorrectOpt ? 'text-emerald-800' : 'text-slate-700'}`}>
                          {q.options[opt]}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Explanation after answering */}
                <AnimatePresence>
                  {answered && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`mt-4 rounded-2xl p-4 border flex items-start gap-3 ${
                        isCorrect
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-amber-50 border-amber-200'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-xl flex-shrink-0 mt-0.5 ${isCorrect ? 'text-emerald-600' : 'text-amber-600'}`}
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        {isCorrect ? 'check_circle' : 'lightbulb'}
                      </span>
                      <div>
                        <p className={`text-sm font-bold mb-0.5 ${isCorrect ? 'text-emerald-800' : 'text-amber-800'}`}>
                          {isCorrect ? 'Correct!' : `Correct answer: ${q.correct}`}
                        </p>
                        <p className={`text-xs leading-relaxed ${isCorrect ? 'text-emerald-700' : 'text-amber-700'}`}>
                          {q.explanation}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Next button */}
                {answered && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-5"
                  >
                    <button
                      onClick={handleNext}
                      className={`w-full py-4 rounded-2xl font-bold text-white text-sm bg-gradient-to-r ${selectedTopic.gradient} shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2`}
                    >
                      {currentQ < questions.length - 1 ? (
                        <>Next Question <span className="material-symbols-outlined text-base">arrow_forward</span></>
                      ) : (
                        <>Submit & View Results <span className="material-symbols-outlined text-base">flag</span></>
                      )}
                    </button>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}

        {/* ── RESULTS ──────────────────────────────────────────────── */}
        {phase === 'results' && selectedTopic && (
          <motion.div
            key="results"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-2xl mx-auto"
          >
            {/* Score card */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 mb-6 text-center">
              {/* Grade circle */}
              <motion.div
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
                className="inline-flex flex-col items-center justify-center w-36 h-36 rounded-full mb-6 mx-auto shadow-xl"
                style={{
                  background: `conic-gradient(${gradeInfo.color} ${percentage * 3.6}deg, #F1F5F9 0deg)`,
                }}
              >
                <div className="w-28 h-28 rounded-full bg-white flex flex-col items-center justify-center">
                  <span className="text-4xl font-extrabold" style={{ color: gradeInfo.color }}>{gradeInfo.grade}</span>
                  <span className="text-xs text-slate-400 font-medium">{percentage}%</span>
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <h2 className="font-headline text-2xl font-extrabold text-slate-800 mb-1">{gradeInfo.label}</h2>
                <p className="text-slate-500 text-sm mb-6">
                  Topic: <span className="font-bold text-indigo-600">{selectedTopic.name}</span>
                </p>

                {/* Score breakdown */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {[
                    { label: 'Correct', value: score, icon: 'check_circle', color: '#10B981' },
                    { label: 'Incorrect', value: questions.length - score, icon: 'cancel', color: '#EF4444' },
                    { label: 'Total', value: questions.length, icon: 'quiz', color: '#6366F1' },
                  ].map(item => (
                    <div key={item.label} className={`${passed ? 'bg-slate-50' : 'bg-slate-50'} rounded-2xl py-4 px-2`}>
                      <span className="material-symbols-outlined text-2xl mb-1 block" style={{ color: item.color, fontVariationSettings: "'FILL' 1" }}>
                        {item.icon}
                      </span>
                      <div className="font-extrabold text-xl text-slate-800">{item.value}</div>
                      <div className="text-xs text-slate-400">{item.label}</div>
                    </div>
                  ))}
                </div>

                {/* Pass/Fail banner */}
                {passed ? (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-5 mb-6"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center flex-shrink-0">
                        <span className="material-symbols-outlined text-white text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>emoji_events</span>
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-emerald-800">Congratulations! 🎉</p>
                        <p className="text-emerald-700 text-sm">You passed! Click below to unlock the <strong>{selectedTopic.name}</strong> skill badge.</p>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="bg-red-50 border border-red-200 rounded-2xl p-5 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-red-500 flex items-center justify-center flex-shrink-0">
                        <span className="material-symbols-outlined text-white text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>sentiment_dissatisfied</span>
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-red-800">Not quite yet</p>
                        <p className="text-red-700 text-sm">You need ≥ 50% to pass. You scored {percentage}%. Review the concepts and try again!</p>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Question review */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-6">
              <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-indigo-500">assignment</span>
                Answer Review
              </h3>
              <div className="space-y-3">
                {questions.map((q, i) => {
                  const userAns = userAnswers[i];
                  const correct = userAns === q.correct;
                  return (
                    <div key={i} className={`rounded-xl p-4 border ${correct ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}`}>
                      <div className="flex items-start gap-3">
                        <span
                          className={`material-symbols-outlined text-lg flex-shrink-0 mt-0.5 ${correct ? 'text-emerald-600' : 'text-red-500'}`}
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          {correct ? 'check_circle' : 'cancel'}
                        </span>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-700 mb-1">Q{i + 1}: {q.question}</p>
                          <p className={`text-xs ${correct ? 'text-emerald-700' : 'text-red-700'}`}>
                            {correct
                              ? `Your answer: ${userAns} — Correct! ✓`
                              : `Your answer: ${userAns || '—'} | Correct: ${q.correct}`}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleRetry}
                className="flex-1 py-4 rounded-2xl font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all text-sm flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-base">refresh</span>
                Retake Exam
              </button>
              {passed ? (
                <button
                  onClick={handleUnlockSkill}
                  className={`flex-1 py-4 rounded-2xl font-bold text-white text-sm bg-gradient-to-r ${selectedTopic.gradient} shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all flex items-center justify-center gap-2`}
                >
                  <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                  Unlock Skill Badge
                </button>
              ) : (
                <button
                  onClick={() => setPhase('select')}
                  className="flex-1 py-4 rounded-2xl font-bold text-white text-sm bg-slate-500 hover:bg-slate-600 transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-base">apps</span>
                  Back to Topics
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* ── UNLOCKED ─────────────────────────────────────────────── */}
        {phase === 'unlocked' && selectedTopic && (
          <motion.div
            key="unlocked"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, type: 'spring', stiffness: 150 }}
            className="flex flex-col items-center justify-center min-h-[70vh] text-center max-w-md mx-auto"
          >
            {/* Confetti-like animated badge */}
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 180, damping: 12 }}
              className={`relative w-40 h-40 rounded-[2.5rem] bg-gradient-to-br ${selectedTopic.gradient} flex items-center justify-center mb-8 shadow-2xl`}
              style={{ boxShadow: `0 20px 60px ${selectedTopic.color}50` }}
            >
              <span className="material-symbols-outlined text-7xl text-white" style={{ fontVariationSettings: "'FILL' 1" }}>
                {selectedTopic.icon}
              </span>
              <div className="absolute -top-3 -right-3 w-10 h-10 bg-amber-400 rounded-full flex items-center justify-center shadow-lg">
                <span className="material-symbols-outlined text-white text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold mb-4">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>emoji_events</span>
                Skill Badge Earned!
              </div>
              <h1 className="font-headline text-3xl font-extrabold text-slate-800 mb-2">
                {selectedTopic.name}
              </h1>
              <p className="text-slate-500 text-sm mb-2">Grade: <span className="font-bold" style={{ color: gradeInfo.color }}>{gradeInfo.grade} — {gradeInfo.label}</span></p>
              <p className="text-slate-500 text-sm mb-8">Score: <span className="font-bold text-indigo-600">{score}/{questions.length} ({percentage}%)</span></p>

              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center">
                    <span className="material-symbols-outlined text-indigo-600 text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>badge</span>
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-slate-800 text-sm">Added to your skill profile</p>
                    <p className="text-slate-500 text-xs">This badge is now visible to recruiters on your profile</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 w-full">
                <button
                  onClick={() => { setPhase('select'); setSelectedTopic(null); }}
                  className={`flex-1 py-4 rounded-2xl font-bold text-white text-sm bg-gradient-to-r ${selectedTopic.gradient} shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all`}
                >
                  Take Another Exam
                </button>
              </div>

              {/* All unlocked skills */}
              {unlockedSkills.length > 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="mt-8 w-full bg-white rounded-2xl p-5 border border-slate-100 shadow-sm"
                >
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">All Your Skills</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {unlockedSkills.map(id => {
                      const t = SKILL_TOPICS.find(s => s.id === id);
                      if (!t) return null;
                      return (
                        <span
                          key={id}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r ${t.gradient}`}
                        >
                          {t.name}
                        </span>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
