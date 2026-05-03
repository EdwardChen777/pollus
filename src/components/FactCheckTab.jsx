import { useState } from 'react';
import { callJSON } from '../lib/claudeApi';

const VERDICT_CONFIG = {
  'True':            { badge: 'bg-green-600',  card: 'bg-green-50  border-green-200',  text: 'text-green-800'  },
  'Mostly True':     { badge: 'bg-green-500',  card: 'bg-green-50  border-green-100',  text: 'text-green-700'  },
  'Missing Context': { badge: 'bg-yellow-500', card: 'bg-yellow-50 border-yellow-200', text: 'text-yellow-800' },
  'Misleading':      { badge: 'bg-orange-500', card: 'bg-orange-50 border-orange-200', text: 'text-orange-800' },
  'False':           { badge: 'bg-red-600',    card: 'bg-red-50    border-red-200',    text: 'text-red-800'    },
};

const SYSTEM = `You are a rigorous fact-checker. Respond ONLY in raw JSON with no markdown backticks or preamble. Be fair, cite specifics, and distinguish between outright falsehood vs. missing context.`;

const USER_TEMPLATE = (claim) =>
  `Fact-check this claim: "${claim}"\n\n` +
  `Respond ONLY in raw JSON:\n` +
  `{"verdict":"True"|"Mostly True"|"Missing Context"|"Misleading"|"False",` +
  `"summary":"2-sentence plain-English explanation",` +
  `"what_is_accurate":"one paragraph",` +
  `"what_is_misleading":"one paragraph",` +
  `"missing_context":"one paragraph",` +
  `"sources_to_check":[{"name":"source name","search_hint":"google search query"}]}`;

function SourceChip({ name, searchHint }) {
  return (
    <a
      href={`https://www.google.com/search?q=${encodeURIComponent(searchHint)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-semibold rounded-full border border-slate-200 hover:border-blue-300 hover:scale-105 hover:underline transition-all duration-200 cursor-pointer"
    >
      Search: {name} →
    </a>
  );
}

function Skeleton() {
  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden animate-pulse">
      <div className="bg-slate-100 p-6">
        <div className="h-8 w-36 bg-slate-200 rounded-full mb-3" />
        <div className="h-4 bg-slate-200 rounded w-full mb-2" />
        <div className="h-4 bg-slate-200 rounded w-4/5" />
      </div>
      <div className="p-6 flex flex-col gap-5">
        {[1, 2, 3].map((k) => (
          <div key={k}>
            <div className="h-3 bg-slate-100 rounded w-28 mb-2" />
            <div className="h-4 bg-slate-100 rounded w-full mb-1" />
            <div className="h-4 bg-slate-100 rounded w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FactCheckTab() {
  const [claim, setClaim] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleCheck() {
    if (!claim.trim() || loading) return;
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const data = await callJSON({ system: SYSTEM, userMessage: USER_TEMPLATE(claim) });
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const cfg = result?.verdict ? (VERDICT_CONFIG[result.verdict] || VERDICT_CONFIG['Missing Context']) : null;

  return (
    <div className="flex flex-col flex-1 bg-slate-50 overflow-y-auto">
      <div className="max-w-2xl mx-auto w-full px-5 py-8">

        {/* Header */}
        <div className="text-center mb-7">
          <div className="text-4xl mb-2">🔍</div>
          <h2 className="text-2xl font-black text-slate-900 mb-1">Fact Checker</h2>
          <p className="text-sm text-slate-500">Paste any political claim, headline, or statistic</p>
        </div>

        {/* Input card */}
        <div className="bg-white rounded-2xl shadow-md p-5 mb-5">
          <textarea
            value={claim}
            onChange={(e) => setClaim(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && e.metaKey) handleCheck(); }}
            placeholder="Paste a political claim, headline, or statistic…"
            rows={4}
            className="w-full text-sm text-slate-800 border border-slate-200 rounded-xl p-3.5 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 resize-none"
          />
          <button
            onClick={handleCheck}
            disabled={loading || !claim.trim()}
            className="mt-3 w-full py-3 bg-blue-600 hover:bg-blue-700 hover:scale-[1.01] active:scale-[0.99] text-white font-bold text-sm rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {loading ? 'Checking…' : 'Check It'}
          </button>
        </div>

        {/* Error state */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 mb-4">
            <strong>Error:</strong> {error}
            {error.includes('401') && (
              <p className="mt-1 text-xs">Add your Anthropic API key to <code className="bg-red-100 px-1 rounded">.env.local</code> as <code className="bg-red-100 px-1 rounded">VITE_ANTHROPIC_API_KEY</code>.</p>
            )}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && <Skeleton />}

        {/* Result card */}
        {result && cfg && (
          <div className={`rounded-2xl border shadow-md overflow-hidden ${cfg.card}`}>

            {/* Verdict banner */}
            <div className={`px-6 py-5 ${cfg.card}`}>
              <span className={`inline-block px-4 py-1.5 rounded-full text-white font-bold text-sm mb-3 ${cfg.badge}`}>
                {result.verdict}
              </span>
              <p className={`text-sm leading-relaxed font-medium ${cfg.text}`}>{result.summary}</p>
            </div>

            {/* Detail sections */}
            <div className="bg-white px-6 py-5 flex flex-col gap-5">
              {[
                { key: 'what_is_accurate',   label: "What's Accurate"   },
                { key: 'what_is_misleading', label: "What's Misleading" },
                { key: 'missing_context',    label: 'Missing Context'   },
              ].map(({ key, label }) =>
                result[key] ? (
                  <section key={key}>
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">{label}</h3>
                    <p className="text-sm text-slate-700 leading-relaxed">{result[key]}</p>
                  </section>
                ) : null
              )}

              {result.sources_to_check?.length > 0 && (
                <section>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Verify With</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.sources_to_check.map((s) => (
                      <SourceChip key={s.name} name={s.name} searchHint={s.search_hint} />
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Disclaimer */}
            <div className="bg-slate-50 px-6 py-3 border-t border-slate-100">
              <p className="text-xs text-slate-400">
                ⚠️ This fact-check is AI-generated. Always verify with primary sources.
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
