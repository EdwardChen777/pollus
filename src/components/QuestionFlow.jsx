import { useState } from 'react';
import { states } from '../data/mockData';

const VOTE_OPTIONS = [
  { value: 0, label: 'Not at all',    bg: 'bg-slate-50 hover:bg-blue-50 border-slate-200 hover:border-blue-300 text-slate-700 hover:-translate-y-0.5 hover:shadow-md' },
  { value: 1, label: 'Somewhat',      bg: 'bg-slate-50 hover:bg-amber-50 border-slate-200 hover:border-amber-300 text-slate-700 hover:-translate-y-0.5 hover:shadow-md' },
  { value: 2, label: 'Significantly', bg: 'bg-slate-50 hover:bg-orange-50 border-slate-200 hover:border-orange-300 text-slate-700 hover:-translate-y-0.5 hover:shadow-md' },
  { value: 3, label: 'Very much so',  bg: 'bg-slate-50 hover:bg-red-50 border-slate-200 hover:border-red-300 text-slate-700 hover:-translate-y-0.5 hover:shadow-md' },
];

const SELECTED_STYLES = [
  'bg-blue-100 border-blue-400 text-blue-800 font-bold',
  'bg-amber-100 border-amber-400 text-amber-800 font-bold',
  'bg-orange-100 border-orange-400 text-orange-800 font-bold',
  'bg-red-100 border-red-400 text-red-800 font-bold',
];

const STATE_OPTIONS = Object.entries(states)
  .map(([abbr, s]) => ({ abbr, name: s.name }))
  .sort((a, b) => a.name.localeCompare(b.name));

export default function QuestionFlow({ questions, userVotes, onVote, onComplete }) {
  const [idx, setIdx] = useState(0);
  const [justVoted, setJustVoted] = useState(null);
  const [stateAbbr, setStateAbbr] = useState('');

  const isStateStep = idx === questions.length;
  const q = !isStateStep ? questions[idx] : null;
  const isLastQuestion = idx === questions.length - 1;
  const answered = q ? userVotes[q.id] !== undefined : false;
  const allDone = questions.every((qu) => userVotes[qu.id] !== undefined);

  const progress = isStateStep ? 100 : ((idx + (answered ? 1 : 0)) / questions.length) * 100;

  function handleVote(value) {
    if (answered || !q) return;
    onVote(q.id, value);
    setJustVoted(value);
    setTimeout(() => {
      setJustVoted(null);
      if (isLastQuestion) {
        setIdx(questions.length); // go to state selector
      } else {
        setIdx((i) => i + 1);
      }
    }, 420);
  }

  // ─── State selection step ────────────────────────────────────────────────
  if (isStateStep) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 bg-linear-to-br from-slate-50 to-blue-50 px-4 py-10">
        <div className="question-card w-full max-w-lg bg-white rounded-3xl shadow-xl p-8">
          <div className="mb-6">
            <div className="flex justify-between text-xs text-slate-400 font-medium mb-2">
              <span>Almost done!</span>
              <span>100% complete</span>
            </div>
            <div className="h-1.5 bg-blue-500 rounded-full" />
          </div>

          <div className="flex items-center gap-2 mb-5">
            <span className="text-2xl">📍</span>
            <span className="text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide bg-blue-50 text-blue-600">
              One last thing
            </span>
          </div>

          <h2 className="text-2xl font-black text-slate-900 leading-tight mb-2">
            Which state do you live in?
          </h2>
          <p className="text-sm text-slate-400 mb-6">
            We'll compare your answers to your state's data and generate a personalized brief.
          </p>

          <div className="relative mb-6">
            <select
              value={stateAbbr}
              onChange={(e) => setStateAbbr(e.target.value)}
              className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 bg-white text-slate-700 text-sm font-medium appearance-none focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-pointer"
            >
              <option value="">Select your state…</option>
              {STATE_OPTIONS.map(({ abbr, name }) => (
                <option key={abbr} value={abbr}>{name}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-400 text-xs">▼</div>
          </div>

          <button
            onClick={() => onComplete(stateAbbr)}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.99] text-white font-bold text-base rounded-2xl transition-all duration-200 shadow-md cursor-pointer"
          >
            Get My Personalized Brief →
          </button>

          <button
            onClick={() => onComplete('')}
            className="w-full mt-2 py-2 text-sm text-slate-400 hover:text-slate-600 transition-colors duration-200 cursor-pointer"
          >
            Skip, continue without location
          </button>
        </div>
      </div>
    );
  }

  // ─── Question step ───────────────────────────────────────────────────────
  return (
    <div className="flex flex-col items-center justify-center flex-1 bg-linear-to-br from-slate-50 to-blue-50 px-4 py-10">
      <div key={q.id} className="question-card w-full max-w-lg bg-white rounded-3xl shadow-xl p-8">

        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-slate-400 font-medium mb-2">
            <span>Question {idx + 1} of {questions.length}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex gap-1 mt-2">
            {questions.map((qu, i) => (
              <div
                key={qu.id}
                className={`flex-1 h-0.5 rounded-full transition-colors duration-300 ${
                  i < idx || userVotes[qu.id] !== undefined ? 'bg-blue-400' : i === idx ? 'bg-blue-300' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Category badge */}
        <div className="flex items-center gap-2 mb-5">
          <span className="text-2xl">{q.emoji}</span>
          <span
            className="text-xs font-bold px-3 py-1 rounded-full tracking-wide uppercase"
            style={{ backgroundColor: q.color + '18', color: q.color }}
          >
            {q.category}
          </span>
        </div>

        {/* Question */}
        <h2 className="text-2xl font-black text-slate-900 leading-tight mb-2">{q.text}</h2>
        <p className="text-sm text-slate-400 mb-8">How much does this affect you or your family?</p>

        {/* Options */}
        <div className="flex flex-col gap-3">
          {VOTE_OPTIONS.map((opt) => {
            const isSelected = userVotes[q.id] === opt.value || justVoted === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => handleVote(opt.value)}
                disabled={answered}
                className={`w-full text-left px-5 py-3.5 rounded-2xl border-2 text-base transition-all duration-200 cursor-pointer
                  ${isSelected ? SELECTED_STYLES[opt.value] : opt.bg}
                  ${answered && !isSelected ? 'opacity-40 cursor-default' : ''}
                `}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Back / skip-to-state nav */}
        <div className="flex justify-between items-center mt-7">
          <button
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            disabled={idx === 0}
            className="text-sm text-slate-400 hover:text-slate-600 disabled:opacity-0 transition-colors duration-200 cursor-pointer"
          >
            ← Previous
          </button>
          {allDone && (
            <button
              onClick={() => setIdx(questions.length)}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 hover:scale-105 transition-all duration-200 cursor-pointer"
            >
              Continue →
            </button>
          )}
        </div>
      </div>

      {/* Dot nav */}
      <div className="flex gap-2 mt-6">
        {questions.map((qu, i) => (
          <button
            key={qu.id}
            onClick={() => setIdx(i)}
            className={`rounded-full transition-all duration-200 cursor-pointer hover:scale-125 ${
              i === idx ? 'w-6 h-2 bg-blue-500' : userVotes[qu.id] !== undefined ? 'w-2 h-2 bg-blue-300' : 'w-2 h-2 bg-slate-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
