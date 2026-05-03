import { useState } from 'react';
import { nationalAverages } from '../data/mockData';
import LearnMore from './LearnMore';

export default function SubIssuePanel({ categoryId, subIssues, selectedSubIssue, onSelect, question }) {
  const [learnMoreCache, setLearnMoreCache] = useState({});

  const sorted = [...subIssues].sort(
    (a, b) => (nationalAverages[b.id] ?? 0) - (nationalAverages[a.id] ?? 0)
  );

  const activeSubIssue = subIssues.find((s) => s.id === selectedSubIssue) || subIssues[0];

  return (
    <aside className="w-64 bg-white border-r border-slate-100 shadow-sm flex flex-col p-4 shrink-0 overflow-y-auto">
      {/* Category header */}
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xl">{question.emoji}</span>
        <h2 className="text-sm font-black text-slate-800">{question.category}</h2>
      </div>
      <p className="text-xs text-slate-400 mb-4 leading-tight">
        Click a sub-issue to update the map
      </p>

      {/* Bar chart */}
      <div className="flex flex-col gap-2">
        {sorted.map((si) => {
          const avg = nationalAverages[si.id] ?? 50;
          const isActive = selectedSubIssue === si.id;
          return (
            <button
              key={si.id}
              onClick={() => onSelect(si.id)}
              className={`w-full text-left rounded-xl p-3 transition-all duration-200 cursor-pointer group ${
                isActive ? 'bg-blue-50 ring-2 ring-blue-400 shadow-sm' : 'hover:bg-slate-50 hover:shadow-md'
              }`}
            >
              <div className="flex justify-between items-baseline mb-1.5">
                <span className={`text-xs font-semibold leading-tight ${isActive ? 'text-blue-700' : 'text-slate-700'}`}>
                  {si.label}
                </span>
                <span className={`text-xs font-bold ml-2 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-500'}`}>
                  {avg}%
                </span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isActive ? 'opacity-100' : 'opacity-60 group-hover:opacity-80'
                  }`}
                  style={{
                    width: `${avg}%`,
                    background: isActive
                      ? 'linear-gradient(90deg, #93c5fd, #ef4444)'
                      : 'linear-gradient(90deg, #cbd5e1, #94a3b8)',
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-2 pt-3 border-t border-slate-100 text-xs text-slate-400 leading-relaxed">
        Bars show national avg. Map shows state variation.
      </div>

      {/* Learn More — collapsible, cached per sub-issue */}
      {activeSubIssue && (
        <LearnMore
          subIssue={activeSubIssue}
          cachedData={learnMoreCache[activeSubIssue.id]}
          onCache={(data) =>
            setLearnMoreCache((c) => ({ ...c, [activeSubIssue.id]: data }))
          }
        />
      )}
    </aside>
  );
}
