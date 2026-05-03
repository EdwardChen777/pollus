import { useState, useEffect, useRef } from 'react';
import { states } from '../data/mockData';
import MiniChoropleth from './MiniChoropleth';

// ─── Static data ────────────────────────────────────────────────────────────

const TODAY_QUESTIONS = [
  { id: 'tq1', text: 'Should public transit be free for residents earning under $40k?',       category: 'Economy',   emoji: '💰', submitter: '@civic_mike' },
  { id: 'tq2', text: 'Do you think your local school has enough mental health counselors?',   category: 'Education', emoji: '📚', submitter: '@parent_of3' },
  { id: 'tq3', text: 'Has the cost of groceries meaningfully impacted your monthly budget?',  category: 'Economy',   emoji: '💰', submitter: '@everyday_voter' },
];

const YESTERDAY_SCORES = {
  AL:55,AK:48,AZ:72,AR:52,CA:88,CO:75,CT:78,DE:70,FL:76,GA:68,
  HI:82,ID:48,IL:78,IN:55,IA:48,KS:50,KY:52,LA:62,ME:55,MD:75,
  MA:82,MI:68,MN:65,MS:58,MO:58,MT:48,NE:50,NV:72,NH:60,NJ:80,
  NM:65,NY:85,NC:64,ND:42,OH:62,OK:52,OR:80,PA:68,RI:75,SC:58,
  SD:42,TN:58,TX:65,UT:55,VT:60,VA:70,WA:82,WV:52,WI:62,WY:42,
};

const CANDIDATE_QUESTIONS = [
  { id:'cq1', text:'Should cities ban single-family zoning to increase housing density?',                 category:'Housing',   emoji:'🏠', submitter:'@urban_planner',     votes:1847 },
  { id:'cq2', text:'Do you think AI will negatively impact your job in the next 5 years?',               category:'Economy',   emoji:'💰', submitter:'@techworker_jane',   votes:2134 },
  { id:'cq3', text:'Should mental health days be legally recognized as sick days?',                      category:'Healthcare',emoji:'🏥', submitter:'@wellness_advocate', votes:1923 },
  { id:'cq4', text:'Do you support free community college for all residents?',                           category:'Education', emoji:'📚', submitter:'@firstgen_student',  votes:1456 },
  { id:'cq5', text:'Should police departments be required to release all body cam footage within 48h?',  category:'Safety',    emoji:'🛡️',submitter:'@transparency_now',  votes:2289 },
  { id:'cq6', text:'Should the US set a legal deadline to phase out gas-powered cars?',                  category:'Climate',   emoji:'🌡️',submitter:'@green_future',      votes:1678 },
];

const CAT_COLORS = {
  Housing:'bg-blue-100 text-blue-700', Healthcare:'bg-emerald-100 text-emerald-700',
  Education:'bg-purple-100 text-purple-700', Safety:'bg-amber-100 text-amber-700',
  Economy:'bg-cyan-100 text-cyan-700', Climate:'bg-teal-100 text-teal-700',
  'Gun Safety':'bg-red-100 text-red-700', Immigration:'bg-orange-100 text-orange-700',
};

const VOTE_LABELS = ['Not at all','Somewhat','Significantly','Very much so'];
const VOTE_STYLES = [
  'bg-slate-50 border-slate-200 hover:bg-blue-50 hover:border-blue-300',
  'bg-slate-50 border-slate-200 hover:bg-amber-50 hover:border-amber-300',
  'bg-slate-50 border-slate-200 hover:bg-orange-50 hover:border-orange-300',
  'bg-slate-50 border-slate-200 hover:bg-red-50 hover:border-red-300',
];
const VOTE_SELECTED = [
  'bg-blue-100 border-blue-400 text-blue-800 font-bold',
  'bg-amber-100 border-amber-400 text-amber-800 font-bold',
  'bg-orange-100 border-orange-400 text-orange-800 font-bold',
  'bg-red-100 border-red-400 text-red-800 font-bold',
];

const MEDALS = ['🥇','🥈','🥉'];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function useCountdown() {
  const [time, setTime] = useState('');
  useEffect(() => {
    function tick() {
      const now = new Date();
      const midnight = new Date(); midnight.setHours(24,0,0,0);
      const d = midnight - now;
      const h = String(Math.floor(d/3600000)).padStart(2,'0');
      const m = String(Math.floor((d%3600000)/60000)).padStart(2,'0');
      const s = String(Math.floor((d%60000)/1000)).padStart(2,'0');
      setTime(`${h}:${m}:${s}`);
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

function avatarLetter(username) {
  return (username.replace('@','')[0] || '?').toUpperCase();
}

function initCandidateVotes() {
  const v = {};
  CANDIDATE_QUESTIONS.forEach(q => {
    v[q.id] = { feature: q.votes, skip: Math.floor(q.votes * 0.22), voted: null };
  });
  return v;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TodayQuestionCard({ q, vote, onVote }) {
  return (
    <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-black text-sm flex items-center justify-center shrink-0">
          {avatarLetter(q.submitter)}
        </div>
        <div>
          <p className="text-xs text-slate-400 mb-0.5">{q.submitter}</p>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${CAT_COLORS[q.category] || 'bg-slate-100 text-slate-600'}`}>
            {q.emoji} {q.category}
          </span>
        </div>
      </div>
      <p className="text-sm font-bold text-slate-800 leading-snug">{q.text}</p>
      <div className="flex flex-col gap-1.5">
        {VOTE_LABELS.map((label, i) => {
          const selected = vote === i;
          return (
            <button
              key={i}
              onClick={() => !vote && vote !== 0 && onVote(i)}
              disabled={vote !== undefined}
              className={`w-full text-left text-xs px-3 py-2 rounded-xl border transition-all duration-200 cursor-pointer ${
                selected ? VOTE_SELECTED[i] : VOTE_STYLES[i]
              } ${vote !== undefined && !selected ? 'opacity-40 cursor-default' : 'hover:-translate-y-0.5 hover:shadow-sm'}`}
            >
              {selected ? '✓ ' : ''}{label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CandidateCard({ q, votes, onVote, isUser }) {
  const total = votes.feature + votes.skip;
  const pct = total > 0 ? Math.round((votes.feature / total) * 100) : 50;

  return (
    <div className={`bg-white rounded-2xl border shadow-sm p-4 transition-all duration-200 hover:shadow-lg ${votes.voted ? 'opacity-60' : ''}`}>
      {isUser && (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full mb-2">
          ⭐ Your question
        </span>
      )}
      <p className="text-sm font-semibold text-slate-800 leading-snug mb-2">{q.text}</p>
      <div className="flex items-center gap-2 mb-3">
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${CAT_COLORS[q.category] || 'bg-slate-100 text-slate-600'}`}>
          {q.emoji} {q.category}
        </span>
        <span className="text-xs text-slate-400">{q.submitter}</span>
      </div>

      {/* Progress bar */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="text-xs font-bold text-slate-600 w-16 text-right">
          {pct}% Feature
        </span>
      </div>
      <p className="text-xs text-slate-400 mb-3">
        {votes.feature.toLocaleString()} feature · {votes.skip.toLocaleString()} skip
      </p>

      {votes.voted ? (
        <p className="text-xs font-semibold text-green-600">✓ Your vote counted</p>
      ) : (
        <div className="flex gap-2">
          <button
            onClick={() => onVote('feature')}
            className="flex-1 py-2 bg-blue-50 hover:bg-green-100 hover:border-green-400 hover:text-green-700 hover:scale-105 text-blue-700 text-xs font-bold rounded-xl border border-blue-200 transition-all duration-200 cursor-pointer"
          >
            👍 Feature it
          </button>
          <button
            onClick={() => onVote('skip')}
            className="flex-1 py-2 bg-slate-50 hover:bg-red-50 hover:border-red-300 hover:text-red-600 hover:scale-105 text-slate-600 text-xs font-bold rounded-xl border border-slate-200 transition-all duration-200 cursor-pointer"
          >
            👎 Skip it
          </button>
        </div>
      )}
    </div>
  );
}

function SubmitModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({ text: '', category: 'Housing', username: '' });

  const CATEGORIES = ['Housing','Healthcare','Education','Safety','Economy','Gun Safety','Climate','Immigration'];

  function handleSubmit() {
    if (!form.text.trim()) return;
    onSubmit(form);
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-black text-slate-900">Submit a Question</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none hover:scale-110 transition-all duration-200 cursor-pointer">×</button>
        </div>

        <div className="flex flex-col gap-3">
          <textarea
            value={form.text}
            onChange={(e) => setForm(f => ({ ...f, text: e.target.value }))}
            placeholder="Write your question..."
            rows={3}
            maxLength={160}
            className="w-full text-sm text-slate-800 border border-slate-200 rounded-xl p-3 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 resize-none"
          />
          <p className="text-xs text-slate-400 text-right -mt-2">{form.text.length}/160</p>

          <select
            value={form.category}
            onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:outline-none focus:border-blue-400 bg-white"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <input
            value={form.username}
            onChange={(e) => setForm(f => ({ ...f, username: e.target.value }))}
            placeholder="Your display name (e.g. @your_name)"
            maxLength={30}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />

          <button
            onClick={handleSubmit}
            disabled={!form.text.trim()}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 hover:scale-[1.01] active:scale-[0.99] text-white font-bold text-sm rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            Submit Question
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

const CAT_EMOJI_MAP = {
  Housing:'🏠', Healthcare:'🏥', Education:'📚', Safety:'🛡️',
  Economy:'💰', 'Gun Safety':'⚖️', Climate:'🌡️', Immigration:'🗽',
};

export default function TodaysPulse() {
  const countdown = useCountdown();
  const [todayVotes, setTodayVotes] = useState({}); // { [id]: 0-3 }
  const [candidateVotes, setCandidateVotes] = useState(initCandidateVotes);
  const [submittedQuestions, setSubmittedQuestions] = useState([]);
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(null);

  // Derived data
  const allAnswered = TODAY_QUESTIONS.every(q => todayVotes[q.id] !== undefined);
  const allCandidates = [...CANDIDATE_QUESTIONS, ...submittedQuestions];
  const leaderboard = [...allCandidates]
    .sort((a, b) => (candidateVotes[b.id]?.feature ?? 0) - (candidateVotes[a.id]?.feature ?? 0))
    .slice(0, 3);

  // Yesterday's stats
  const yScores = Object.values(YESTERDAY_SCORES);
  const ySorted = Object.entries(YESTERDAY_SCORES).sort((a,b) => b[1]-a[1]);
  const top3States = ySorted.slice(0,3).map(([abbr]) => states[abbr]?.name || abbr);
  const bot3States = ySorted.slice(-3).map(([abbr]) => states[abbr]?.name || abbr);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }

  function handleSubmitQuestion(form) {
    const id = `uq_${Date.now()}`;
    const emoji = CAT_EMOJI_MAP[form.category] || '❓';
    const submitter = form.username.trim()
      ? (form.username.startsWith('@') ? form.username : `@${form.username}`)
      : '@anonymous';
    const newQ = { id, text: form.text, category: form.category, emoji, submitter, isUser: true };

    setSubmittedQuestions(prev => [...prev, newQ]);
    setCandidateVotes(prev => ({ ...prev, [id]: { feature: 1, skip: 0, voted: null } }));
    setModal(false);
    showToast('Submitted! See how people vote on your question below ↓');
  }

  function handleCandidateVote(id, type) {
    setCandidateVotes(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        feature: prev[id].feature + (type === 'feature' ? 1 : 0),
        skip: prev[id].skip + (type === 'skip' ? 1 : 0),
        voted: type,
      },
    }));
  }

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50">
      <div className="max-w-4xl mx-auto px-5 py-6 flex flex-col gap-8">

        {/* ── Header ── */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-5">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-xl font-black text-slate-900 mb-1">📅 Today's Pulse</h2>
              <p className="text-sm text-slate-500">Submitted by the community · Voted on by 2,847 people yesterday</p>
            </div>
            <div className="text-right bg-slate-50 rounded-xl px-4 py-2 border border-slate-200">
              <p className="text-xs text-slate-400 font-medium mb-0.5">⏱ Next questions in</p>
              <p className="text-2xl font-black text-slate-900 tabular-nums tracking-tight">{countdown}</p>
            </div>
          </div>
        </div>

        {/* ── Today's Questions ── */}
        <section>
          <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider mb-3">Today's Questions</h3>
          {allAnswered ? (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
              <div className="text-3xl mb-2">✅</div>
              <p className="text-base font-bold text-green-800">Your answers are in.</p>
              <p className="text-sm text-green-600 mt-1">Check back tomorrow for new questions.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {TODAY_QUESTIONS.map(q => (
                <TodayQuestionCard
                  key={q.id}
                  q={q}
                  vote={todayVotes[q.id]}
                  onVote={(v) => setTodayVotes(prev => ({ ...prev, [q.id]: v }))}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── Yesterday's Results ── */}
        <section>
          <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider mb-3">Yesterday's Results</h3>
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden">
            <div className="p-4 border-b border-slate-100">
              <p className="text-sm font-bold text-slate-800 mb-0.5">
                "Do you feel your city is doing enough to address homelessness?"
              </p>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-red-400 rounded-full" style={{ width: '67%' }} />
                </div>
                <span className="text-sm font-bold text-slate-700 shrink-0">67%</span>
                <span className="text-xs text-slate-500 shrink-0">said Significantly or Very much so</span>
              </div>
            </div>

            <div style={{ height: 220 }} className="relative">
              <MiniChoropleth stateScores={YESTERDAY_SCORES} />
            </div>

            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex flex-wrap gap-6">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Most Concerned</p>
                <div className="flex gap-1">
                  {top3States.map(s => (
                    <span key={s} className="text-xs font-semibold px-2 py-0.5 bg-red-100 text-red-700 rounded-full">{s}</span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Least Concerned</p>
                <div className="flex gap-1">
                  {bot3States.map(s => (
                    <span key={s} className="text-xs font-semibold px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Submit a Question ── */}
        <section>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider">Submit a Question</h3>
              <p className="text-xs text-slate-400 mt-0.5">Top questions get featured tomorrow</p>
            </div>
            <button
              onClick={() => setModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 hover:scale-105 active:scale-95 text-white font-bold text-sm rounded-xl transition-all duration-200 cursor-pointer shadow-sm"
            >
              + Submit a Question
            </button>
          </div>
        </section>

        {/* ── Vote on Tomorrow's Questions ── */}
        <section>
          <div className="mb-4">
            <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider">Help Choose Tomorrow's Questions</h3>
            <p className="text-xs text-slate-400 mt-0.5">Top 3 most voted questions become tomorrow's Pulse 🏆</p>
          </div>

          {/* Leaderboard */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 mb-5">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Current Leaders</p>
            <div className="flex flex-col gap-2">
              {leaderboard.map((q, i) => {
                const v = candidateVotes[q.id] || { feature: 0 };
                return (
                  <div key={q.id} className="flex items-center gap-3 rounded-xl px-2 py-1 hover:bg-slate-50 transition-colors duration-200">
                    <span className="text-xl w-7">{MEDALS[i]}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-700 truncate">{q.text}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${CAT_COLORS[q.category] || 'bg-slate-100 text-slate-600'}`}>
                          {q.emoji} {q.category}
                        </span>
                      </div>
                    </div>
                    <span className="text-sm font-black text-blue-600 shrink-0">{v.feature.toLocaleString()}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* All candidates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allCandidates.map(q => (
              <CandidateCard
                key={q.id}
                q={q}
                votes={candidateVotes[q.id] || { feature: 0, skip: 0, voted: null }}
                isUser={q.isUser}
                onVote={(type) => handleCandidateVote(q.id, type)}
              />
            ))}
          </div>
        </section>

      </div>

      {/* Modal */}
      {modal && <SubmitModal onClose={() => setModal(false)} onSubmit={handleSubmitQuestion} />}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-sm font-semibold px-5 py-3 rounded-xl shadow-xl z-50">
          {toast}
        </div>
      )}
    </div>
  );
}
