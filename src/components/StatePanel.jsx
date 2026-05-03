import { states, nationalAverages, CATEGORY_SUBISSUES } from '../data/mockData';

const STATE_ICONS = {
  AL:'🌙', AK:'🏔️', AZ:'🌵', AR:'💎', CA:'🌴', CO:'⛰️', CT:'⚓', DE:'🦅',
  FL:'🌴', GA:'🍑', HI:'🌺', ID:'🥔', IL:'🏙️', IN:'🏎️', IA:'🌽', KS:'🌾',
  KY:'🐎', LA:'🎺', ME:'🦞', MD:'🦀', MA:'🎓', MI:'🚗', MN:'❄️', MS:'🎸',
  MO:'⛲', MT:'🏔️', NE:'🌽', NV:'🎰', NH:'🍁', NJ:'🗽', NM:'🌵', NY:'🗽',
  NC:'🌲', ND:'🌾', OH:'🏭', OK:'🛢️', OR:'🌲', PA:'🔔', RI:'⚓', SC:'🌙',
  SD:'🏔️', TN:'🎸', TX:'🤠', UT:'🧂', VT:'🍁', VA:'🦅', WA:'☕', WV:'⛏️',
  WI:'🧀', WY:'🏔️',
};

function generateInsight(stateName, stateData, subIssues, categoryId) {
  const diffs = subIssues.map((si) => ({
    label: si.label,
    val: stateData[si.id] ?? 50,
    avg: nationalAverages[si.id] ?? 50,
    diff: (stateData[si.id] ?? 50) - (nationalAverages[si.id] ?? 50),
  }));
  const topVal = diffs.reduce((a, b) => (a.val > b.val ? a : b));
  const bigDiff = diffs.reduce((a, b) => (Math.abs(a.diff) > Math.abs(b.diff) ? a : b));

  if (Math.abs(bigDiff.diff) >= 6) {
    const dir = bigDiff.diff > 0 ? 'more concerned' : 'less concerned';
    return `${stateName} is notably ${dir} about ${bigDiff.label} (${bigDiff.val}%) compared to the national average of ${bigDiff.avg}%.`;
  }
  return `${stateName} is most concerned about ${topVal.label} at ${topVal.val}%.`;
}

export default function StatePanel({ stateAbbr, categoryId, subIssues, onClose }) {
  if (!stateAbbr) return null;
  const stateData = states[stateAbbr];
  if (!stateData) return null;

  const catBase = stateData[categoryId] ?? 50;
  const catAvg = nationalAverages[categoryId] ?? 50;
  const catDiff = catBase - catAvg;

  const sortedSubs = [...subIssues].sort(
    (a, b) => (stateData[b.id] ?? 0) - (stateData[a.id] ?? 0)
  );

  const insight = generateInsight(stateData.name, stateData, subIssues, categoryId);

  return (
    <div className="w-72 bg-white border-l border-slate-100 shadow-xl flex flex-col p-4 shrink-0 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{STATE_ICONS[stateAbbr] || '🗺️'}</span>
          <div>
            <h2 className="text-base font-black text-slate-800">{stateData.name}</h2>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-600">{catBase}% concerned</span>
              <span className={`text-xs font-bold ${catDiff >= 0 ? 'text-red-500' : 'text-blue-500'}`}>
                {catDiff >= 0 ? `+${catDiff}` : catDiff} vs avg
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 text-xl leading-none p-1 rounded-lg hover:bg-slate-100 hover:scale-110 transition-all duration-200 cursor-pointer"
        >
          ×
        </button>
      </div>

      {/* Insight */}
      <div className="bg-blue-50 rounded-xl p-3 mb-4">
        <p className="text-xs text-blue-700 leading-relaxed">
          <span className="font-bold">💡 Insight: </span>{insight}
        </p>
      </div>

      {/* Sub-issue breakdown */}
      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
        Sub-issue Breakdown
      </h3>

      <div className="flex flex-col gap-2.5">
        {sortedSubs.map((si) => {
          const val = stateData[si.id] ?? 50;
          const avg = nationalAverages[si.id] ?? 50;
          const diff = val - avg;
          return (
            <div key={si.id}>
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-xs font-semibold text-slate-700 leading-tight">{si.label}</span>
                <div className="flex items-center gap-1 ml-2 shrink-0">
                  <span className="text-xs font-bold text-slate-800">{val}%</span>
                  <span className={`text-xs font-semibold ${diff >= 0 ? 'text-red-400' : 'text-blue-400'}`}>
                    {diff >= 0 ? `+${diff}` : diff}
                  </span>
                </div>
              </div>
              <div className="relative h-2.5 bg-slate-100 rounded-full overflow-visible">
                {/* State bar */}
                <div
                  className="absolute top-0 left-0 h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${val}%`,
                    background: 'linear-gradient(90deg, #93c5fd, #ef4444)',
                    opacity: 0.85,
                  }}
                />
                {/* National avg marker */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-slate-500 rounded z-10"
                  style={{ left: `${avg}%` }}
                  title={`National avg: ${avg}%`}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-slate-400 mt-4">
        <span className="inline-block w-2 h-2 bg-slate-500 rounded-sm mr-1.5" />
        Marker = national average
      </p>
    </div>
  );
}
