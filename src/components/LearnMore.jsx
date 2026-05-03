import { useState, useEffect } from 'react';
import { callJSON } from '../lib/claudeApi';
import { nationalAverages } from '../data/mockData';

const SYSTEM = `You are a concise policy researcher. Respond ONLY in raw JSON with no markdown backticks or preamble.`;

function buildPrompt(label, avg) {
  return (
    `The civic issue is: "${label}" (${avg}% national concern level in the US).\n\n` +
    `Respond ONLY in raw JSON:\n` +
    `{"why_persists":"2 sentences on root causes",` +
    `"worked_elsewhere":"1 real-world example from another country or US city that shows progress",` +
    `"policy_calls":["commonly proposed solution 1","commonly proposed solution 2"],` +
    `"sources":[{"name":"Source name","search_hint":"google search query to find real data on this"}]}`
  );
}

function SourceChip({ name, searchHint }) {
  return (
    <a
      href={`https://www.google.com/search?q=${encodeURIComponent(searchHint)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-700 text-xs font-semibold rounded-full border border-slate-200 hover:border-blue-200 hover:scale-105 hover:underline transition-all duration-200 cursor-pointer"
    >
      Search: {name} →
    </a>
  );
}

function Skeleton() {
  return (
    <div className="mt-3 animate-pulse flex flex-col gap-3">
      {[80, 100, 60].map((w, i) => (
        <div key={i} className="h-3 bg-slate-100 rounded" style={{ width: `${w}%` }} />
      ))}
    </div>
  );
}

export default function LearnMore({ subIssue, cachedData, onCache }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Close panel whenever the sub-issue changes
  useEffect(() => {
    setOpen(false);
    setError(null);
  }, [subIssue?.id]);

  async function handleToggle() {
    if (open) { setOpen(false); return; }
    setOpen(true);

    // Already cached
    if (cachedData) return;

    setLoading(true);
    setError(null);
    try {
      const avg = nationalAverages[subIssue.id] ?? 50;
      const data = await callJSON({ system: SYSTEM, userMessage: buildPrompt(subIssue.label, avg) });
      onCache(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const data = cachedData;

  return (
    <div className="mt-3 border-t border-slate-100 pt-3">
      <button
        onClick={handleToggle}
        className="flex items-center justify-between w-full text-xs font-bold text-blue-600 hover:text-blue-800 transition-all duration-200 cursor-pointer hover:scale-[1.01]"
      >
        <span>📖 Learn More</span>
        <span className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>▼</span>
      </button>

      {open && (
        <div className="mt-3">
          {loading && <Skeleton />}

          {error && (
            <p className="text-xs text-red-500 mt-2">
              Failed to load. Check your API key.
            </p>
          )}

          {data && !loading && (
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Why this persists</p>
                <p className="text-xs text-slate-600 leading-relaxed">{data.why_persists}</p>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">What's worked elsewhere</p>
                <p className="text-xs text-slate-600 leading-relaxed">{data.worked_elsewhere}</p>
              </div>

              {data.policy_calls?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">What people are calling for</p>
                  <ul className="flex flex-col gap-1">
                    {data.policy_calls.map((p) => (
                      <li key={p} className="flex items-start gap-1.5 text-xs text-slate-600">
                        <span className="text-blue-400 shrink-0 mt-0.5">→</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {data.sources?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Learn more</p>
                  <div className="flex flex-wrap gap-1.5">
                    {data.sources.map((s) => (
                      <SourceChip key={s.name} name={s.name} searchHint={s.search_hint} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
