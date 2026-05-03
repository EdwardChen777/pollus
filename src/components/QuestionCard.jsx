import { useState } from 'react';
import mockData from '../data/mockData.json';

const VOTE_OPTIONS = [
  { label: 'Not at all', value: 0, color: 'bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200' },
  { label: 'Somewhat', value: 1, color: 'bg-amber-100 text-amber-700 hover:bg-amber-200 border-amber-200' },
  { label: 'Significantly', value: 2, color: 'bg-orange-100 text-orange-700 hover:bg-orange-200 border-orange-200' },
  { label: 'Very much so', value: 3, color: 'bg-red-100 text-red-700 hover:bg-red-200 border-red-200' },
];

// Fake aggregate percentages for demo
const FAKE_RESULTS = {
  0: [12, 22, 35, 31],
  1: [18, 28, 30, 24],
  2: [20, 32, 28, 20],
  3: [14, 25, 33, 28],
  4: [10, 22, 38, 30],
  5: [22, 30, 28, 20],
  6: [16, 24, 34, 26],
  7: [25, 32, 25, 18],
};

export default function QuestionCard({ question, questionIndex, totalQuestions, onNext, onPrev, userVotes, onVote }) {
  const hasVoted = userVotes[question.id] !== undefined;
  const results = FAKE_RESULTS[questionIndex] || [25, 25, 25, 25];
  const totalResponses = 12847 + questionIndex * 2341;

  return (
    <div className="flex flex-col h-full">
      {/* Progress */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs text-slate-400 font-medium">
          {questionIndex + 1} of {totalQuestions}
        </span>
        <div className="flex gap-1">
          {Array.from({ length: totalQuestions }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 w-5 rounded-full transition-colors ${
                i === questionIndex ? 'bg-blue-500' : i < questionIndex ? 'bg-blue-200' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Category badge */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">{question.emoji}</span>
        <span
          className="text-xs font-semibold px-2.5 py-1 rounded-full"
          style={{ backgroundColor: question.color + '20', color: question.color }}
        >
          {question.category}
        </span>
      </div>

      {/* Question */}
      <h2 className="text-base font-bold text-slate-800 leading-snug mb-1">{question.text}</h2>
      <p className="text-xs text-slate-400 mb-5">
        {totalResponses.toLocaleString()} responses collected across the US
      </p>

      {/* Voting */}
      {!hasVoted ? (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
            How does this affect you?
          </p>
          {VOTE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onVote(question.id, opt.value)}
              className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${opt.color}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ) : (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-green-500 text-sm">✓</span>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Your vote: {VOTE_OPTIONS[userVotes[question.id]].label}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            {VOTE_OPTIONS.map((opt, i) => (
              <div key={opt.value}>
                <div className="flex justify-between text-xs text-slate-600 mb-1">
                  <span className={userVotes[question.id] === opt.value ? 'font-bold' : ''}>
                    {opt.label}
                  </span>
                  <span className="font-semibold">{results[i]}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${results[i]}%`,
                      backgroundColor: question.color,
                      opacity: userVotes[question.id] === opt.value ? 1 : 0.4,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex gap-2 mt-auto pt-5">
        <button
          onClick={onPrev}
          disabled={questionIndex === 0}
          className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          ← Prev
        </button>
        <button
          onClick={onNext}
          disabled={questionIndex === totalQuestions - 1}
          className="flex-1 py-2.5 rounded-xl bg-blue-500 text-white text-sm font-semibold hover:bg-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
