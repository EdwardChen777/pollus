import { questions, POLICY_DATA } from '../data/mockData';

const SEVERITY_LABEL = ['Not at all', 'Somewhat', 'Significantly', 'Very much so'];
const SEVERITY_COLOR = ['text-blue-500', 'text-amber-500', 'text-orange-500', 'text-red-500'];
const BAR_COLOR = ['bg-blue-200', 'bg-amber-200', 'bg-orange-300', 'bg-red-400'];

export default function ThankYou({ userVotes, onExploreMap }) {
  // Sort questions by severity (highest concern first)
  const ranked = [...questions]
    .filter((q) => userVotes[q.id] !== undefined)
    .sort((a, b) => (userVotes[b.id] || 0) - (userVotes[a.id] || 0));

  const topConcerns = ranked.filter((q) => (userVotes[q.id] || 0) >= 2);
  const focusList = topConcerns.length > 0 ? topConcerns.slice(0, 3) : ranked.slice(0, 2);

  return (
    <div className="flex flex-col items-center flex-1 bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-10 overflow-y-auto">
      <div className="w-full max-w-2xl">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🗳️</div>
          <h1 className="text-3xl font-black text-slate-900 mb-2">Thank you for sharing your view</h1>
          <p className="text-slate-500">Your responses have been added to the national dataset. Here's what the data suggests about your priorities.</p>
        </div>

        {/* Your concern levels */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Your Concern Levels</h2>
          <div className="flex flex-col gap-3">
            {ranked.map((q) => {
              const v = userVotes[q.id] ?? 0;
              return (
                <div key={q.id} className="flex items-center gap-3">
                  <span className="text-lg w-7 shrink-0">{q.emoji}</span>
                  <span className="text-sm text-slate-700 w-28 shrink-0">{q.category}</span>
                  <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${BAR_COLOR[v]}`}
                      style={{ width: `${[10, 40, 70, 100][v]}%` }}
                    />
                  </div>
                  <span className={`text-xs font-semibold w-24 text-right ${SEVERITY_COLOR[v]}`}>
                    {SEVERITY_LABEL[v]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Policy Brief */}
        {focusList.length > 0 && (
          <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-lg">🤖</span>
              <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Policy Brief — Your Top Priorities</h2>
            </div>

            <div className="flex flex-col gap-6">
              {focusList.map((q) => {
                const pd = POLICY_DATA[q.id];
                if (!pd) return null;
                return (
                  <div key={q.id}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-base">{q.emoji}</span>
                      <h3 className="font-bold text-slate-800">{q.category}</h3>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed mb-3">{pd.brief}</p>
                    <ul className="flex flex-col gap-1.5">
                      {pd.policies.map((p) => (
                        <li key={p} className="flex items-start gap-2 text-sm text-slate-700">
                          <span className="text-blue-400 mt-0.5 shrink-0">→</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="text-center">
          <p className="text-sm text-slate-500 mb-4">
            See how your concerns compare to the rest of the country — state by state.
          </p>
          <button
            onClick={onExploreMap}
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-base rounded-2xl shadow-lg transition-colors"
          >
            Explore the Map →
          </button>
        </div>

      </div>
    </div>
  );
}
