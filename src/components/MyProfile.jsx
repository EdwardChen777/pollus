import { useState, useEffect } from 'react';
import { questions, nationalAverages, states } from '../data/mockData';
import { callJSON } from '../lib/claudeApi';

// ─── Radar chart constants ────────────────────────────────────────────────────

const CX = 160, CY = 155, R = 95;
const VOTE_TO_SCORE = [12, 37, 62, 87];
const AXIS_COUNT = 8;

function polarToXY(angle, r) {
  const rad = (angle - 90) * (Math.PI / 180);
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) };
}

function buildPolygonPoints(scores) {
  return scores.map((s, i) => {
    const angle = (i / AXIS_COUNT) * 360;
    const r = (s / 100) * R;
    const pt = polarToXY(angle, r);
    return `${pt.x},${pt.y}`;
  }).join(' ');
}

function RadarChart({ userScores, avgScores }) {
  const rings = [0.25, 0.5, 0.75, 1.0];

  return (
    <svg viewBox="0 0 320 310" className="w-full max-w-xs mx-auto">
      {/* Grid rings */}
      {rings.map((t) => {
        const pts = Array.from({ length: AXIS_COUNT }, (_, i) => {
          const angle = (i / AXIS_COUNT) * 360;
          const pt = polarToXY(angle, R * t);
          return `${pt.x},${pt.y}`;
        }).join(' ');
        return (
          <polygon
            key={t}
            points={pts}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1"
          />
        );
      })}

      {/* Axis spokes */}
      {questions.map((_, i) => {
        const angle = (i / AXIS_COUNT) * 360;
        const outer = polarToXY(angle, R);
        return (
          <line
            key={i}
            x1={CX} y1={CY}
            x2={outer.x} y2={outer.y}
            stroke="#e2e8f0"
            strokeWidth="1"
          />
        );
      })}

      {/* National average polygon */}
      <polygon
        points={buildPolygonPoints(avgScores)}
        fill="rgba(148,163,184,0.15)"
        stroke="#94a3b8"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />

      {/* User polygon */}
      <polygon
        points={buildPolygonPoints(userScores)}
        fill="rgba(20,184,166,0.2)"
        stroke="#14b8a6"
        strokeWidth="2"
      />

      {/* Axis labels */}
      {questions.map((q, i) => {
        const angle = (i / AXIS_COUNT) * 360;
        const pt = polarToXY(angle, R + 18);
        const anchor = pt.x < CX - 5 ? 'end' : pt.x > CX + 5 ? 'start' : 'middle';
        return (
          <text
            key={i}
            x={pt.x} y={pt.y}
            textAnchor={anchor}
            dominantBaseline="middle"
            fontSize="10"
            fontWeight="600"
            fill="#64748b"
          >
            {q.emoji}
          </text>
        );
      })}

      {/* Center dot */}
      <circle cx={CX} cy={CY} r="3" fill="#14b8a6" />
    </svg>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const SEVERITY_LABELS = ['Not at all', 'Somewhat', 'Significantly', 'Very much so'];
const SEVERITY_COLORS = ['text-blue-600', 'text-amber-600', 'text-orange-600', 'text-red-600'];
const BAR_COLORS = ['bg-blue-400', 'bg-amber-400', 'bg-orange-400', 'bg-red-500'];

function buildProfilePrompt(userVotes) {
  const answers = questions.map((q) => ({
    issue: q.category,
    severity: SEVERITY_LABELS[userVotes[q.id] ?? 0],
  }));
  return `Based on this person's survey responses, generate a political profile in JSON.
Responses: ${JSON.stringify(answers)}
Return ONLY valid JSON with exactly these keys:
{
  "headline": "<10-word characterization of this person's political outlook>",
  "description": "<2-sentence description of their overall priorities and values>",
  "doesnt_fit_because": "<1 sentence about where they don't fit neatly into left/right>",
  "you_align_with": ["<group1>", "<group2>", "<group3>"]
}`;
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function MyProfile({ userVotes }) {
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(userVotes).length;
  const isComplete = answeredCount === totalQuestions;

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const userScores = questions.map((q) => VOTE_TO_SCORE[userVotes[q.id] ?? 0]);
  const avgScores = questions.map((q) => nationalAverages[q.id] ?? 50);

  useEffect(() => {
    if (!isComplete || profile) return;
    setLoading(true);
    setError(null);
    callJSON({
      system: 'You are a political analyst. Return only valid JSON, no markdown.',
      userMessage: buildProfilePrompt(userVotes),
    })
      .then((data) => { setProfile(data); setLoading(false); })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, [isComplete]);

  if (!isComplete) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 p-8">
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4">🗳️</div>
          <h2 className="text-xl font-black text-slate-900 mb-2">Complete the Survey First</h2>
          <p className="text-sm text-slate-500 mb-1">
            Answer all {totalQuestions} questions in the <strong>Share Your View</strong> tab to unlock your profile.
          </p>
          <p className="text-xs text-slate-400 mt-3">
            {answeredCount}/{totalQuestions} answered
          </p>
          <div className="mt-3 h-2 bg-slate-200 rounded-full overflow-hidden max-w-[160px] mx-auto">
            <div
              className="h-full bg-blue-500 rounded-full transition-all"
              style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50">
      <div className="max-w-3xl mx-auto px-5 py-6 flex flex-col gap-8">

        {/* ── Header ── */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-5">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-teal-400 to-blue-500 flex items-center justify-center shadow-md shrink-0">
              <span className="text-white text-2xl font-black">P</span>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-black text-slate-900 mb-0.5">My Civic Profile</h2>
              <p className="text-sm text-slate-500">Based on your survey responses · AI-generated</p>
            </div>
            <span className="bg-green-50 text-green-700 text-xs font-bold px-3 py-1.5 rounded-full border border-green-200">
              ✓ {totalQuestions}/{totalQuestions} answered
            </span>
          </div>
        </div>

        {/* ── AI Profile Summary ── */}
        <section>
          <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider mb-3">AI Profile Summary</h3>
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-5 min-h-[140px]">
            {loading && (
              <div className="flex flex-col gap-3 animate-pulse">
                <div className="h-5 bg-slate-100 rounded-lg w-3/4" />
                <div className="h-4 bg-slate-100 rounded-lg w-full" />
                <div className="h-4 bg-slate-100 rounded-lg w-5/6" />
                <div className="h-4 bg-slate-100 rounded-lg w-2/3" />
              </div>
            )}
            {error && (
              <p className="text-sm text-red-500">Could not load profile: {error}</p>
            )}
            {profile && (
              <div className="flex flex-col gap-4">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-1">Your Political Outlook</p>
                  <p className="text-lg font-black text-slate-900">{profile.headline}</p>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{profile.description}</p>
                {profile.doesnt_fit_because && (
                  <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                    <p className="text-xs font-bold text-amber-700 mb-1">Where you don't fit neatly</p>
                    <p className="text-sm text-amber-800">{profile.doesnt_fit_because}</p>
                  </div>
                )}
                {profile.you_align_with?.length > 0 && (
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-2">You tend to align with</p>
                    <div className="flex flex-wrap gap-2">
                      {profile.you_align_with.map((g) => (
                        <span key={g} className="text-xs font-semibold px-3 py-1.5 bg-teal-50 text-teal-700 border border-teal-200 rounded-full">
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* ── Radar chart ── */}
        <section>
          <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider mb-3">Issue Radar</h3>
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-5">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="w-full md:w-1/2">
                <RadarChart userScores={userScores} avgScores={avgScores} />
              </div>
              <div className="flex flex-col gap-3 w-full md:w-1/2">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-1.5 rounded-full bg-teal-400" />
                  <span className="text-xs font-semibold text-slate-600">You</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-1.5 rounded-full bg-slate-300" style={{ borderTop: '1.5px dashed #94a3b8', background: 'none' }} />
                  <span className="text-xs font-semibold text-slate-400">National avg</span>
                </div>
                <div className="mt-2 flex flex-col gap-1.5">
                  {questions.map((q) => {
                    const val = userVotes[q.id] ?? 0;
                    const avg = avgScores[questions.indexOf(q)];
                    const diff = VOTE_TO_SCORE[val] - avg;
                    return (
                      <div key={q.id} className="flex items-center gap-2">
                        <span className="text-base w-5">{q.emoji}</span>
                        <span className="text-xs text-slate-500 w-20 truncate">{q.category}</span>
                        <span className={`text-xs font-bold ml-auto ${diff >= 0 ? 'text-red-500' : 'text-blue-500'}`}>
                          {diff >= 0 ? `+${diff}` : diff} vs avg
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Issue breakdown ── */}
        <section>
          <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider mb-3">Issue-by-Issue Breakdown</h3>
          <div className="flex flex-col gap-3">
            {questions.map((q) => {
              const val = userVotes[q.id] ?? 0;
              const score = VOTE_TO_SCORE[val];
              const avg = nationalAverages[q.id] ?? 50;
              const avgPct = (avg / 100) * 100;

              return (
                <div key={q.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{q.emoji}</span>
                      <span className="text-sm font-bold text-slate-800">{q.category}</span>
                    </div>
                    <span className={`text-xs font-bold ${SEVERITY_COLORS[val]}`}>
                      {SEVERITY_LABELS[val]}
                    </span>
                  </div>

                  <div className="relative h-3 bg-slate-100 rounded-full overflow-visible mb-1">
                    {/* User bar */}
                    <div
                      className={`absolute left-0 top-0 h-full rounded-full transition-all ${BAR_COLORS[val]}`}
                      style={{ width: `${score}%` }}
                    />
                    {/* National avg marker */}
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-0.5 h-5 bg-slate-400 rounded-full"
                      style={{ left: `${avgPct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-slate-400">Community-led</span>
                    <span className="text-xs text-slate-400 font-medium">
                      Nat'l avg: {avg}
                    </span>
                    <span className="text-xs text-slate-400">Market-led</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <p className="text-xs text-slate-400 text-center pb-4">
          Profile is AI-generated based on your responses. Not a political affiliation assessment.
        </p>
      </div>
    </div>
  );
}
