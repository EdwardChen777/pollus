import { useState, useEffect } from 'react';
import { questions, states, CATEGORY_SUBISSUES, nationalAverages } from './data/mockData';
import Map from './components/Map';
import SubIssuePanel from './components/SubIssuePanel';
import StatePanel from './components/StatePanel';
import Legend from './components/Legend';
import QuestionFlow from './components/QuestionFlow';
import ChatTab from './components/ChatTab';
import FactCheckTab from './components/FactCheckTab';
import TodaysPulse from './components/TodaysPulse';
import MyProfile from './components/MyProfile';

const SEVERITY_LABELS = ['Not at all', 'Somewhat', 'Significantly', 'Very much so'];

function defaultSubIssue(catId) {
  const defs = CATEGORY_SUBISSUES[catId] || [];
  if (!defs.length) return catId;
  return defs.reduce((a, b) => ((nationalAverages[a.id] ?? 0) >= (nationalAverages[b.id] ?? 0) ? a : b)).id;
}

function buildChatInitialMessage(userVotes, stateAbbr) {
  const answers = questions
    .map((q) => `${q.category}: ${SEVERITY_LABELS[userVotes[q.id] ?? 0]}`)
    .join(', ');
  const stateName = stateAbbr ? (states[stateAbbr]?.name || stateAbbr) : 'an unspecified location';
  return `I just completed the survey. My answers were: ${answers}. My state is ${stateName}. Give me a personalized 3-sentence policy brief based on my answers and how my state compares nationally.`;
}

const CATEGORY_STYLES = {
  housing:     { active: 'bg-blue-100 text-blue-700 border-blue-300',        dot: 'bg-blue-500' },
  healthcare:  { active: 'bg-emerald-100 text-emerald-700 border-emerald-300', dot: 'bg-emerald-500' },
  education:   { active: 'bg-purple-100 text-purple-700 border-purple-300',  dot: 'bg-purple-500' },
  safety:      { active: 'bg-amber-100 text-amber-700 border-amber-300',     dot: 'bg-amber-500' },
  economy:     { active: 'bg-cyan-100 text-cyan-700 border-cyan-300',        dot: 'bg-cyan-500' },
  guns:        { active: 'bg-red-100 text-red-700 border-red-300',           dot: 'bg-red-500' },
  climate:     { active: 'bg-teal-100 text-teal-700 border-teal-300',        dot: 'bg-teal-500' },
  immigration: { active: 'bg-orange-100 text-orange-700 border-orange-300',  dot: 'bg-orange-500' },
};

const TABS = [
  { id: 'questions',   icon: '🗳️', label: 'Share Your View' },
  { id: 'map',         icon: '🗺️', label: 'Explore Map'    },
  { id: 'todayspulse', icon: '📅', label: "Today's Pulse"  },
  { id: 'chat',        icon: '💬', label: 'Ask PulseMap'   },
  { id: 'factcheck',   icon: '🔍', label: 'Fact Check'     },
  { id: 'profile',     icon: '👤', label: 'My Profile'     },
];

export default function App() {
  const [tab, setTab]                     = useState('questions');
  const [userVotes, setUserVotes]         = useState({});
  const [chatKey, setChatKey]             = useState(0);
  const [chatInitialMsg, setChatInitialMsg] = useState(null);
  const [selectedCat, setSelectedCat]     = useState('housing');
  const [selectedSubIssue, setSelectedSubIssue] = useState(() => defaultSubIssue('housing'));
  const [selectedState, setSelectedState] = useState(null);

  useEffect(() => {
    setSelectedSubIssue(defaultSubIssue(selectedCat));
    setSelectedState(null);
  }, [selectedCat]);

  function handleVote(qId, value) {
    setUserVotes((v) => ({ ...v, [qId]: value }));
  }

  // Called when question flow + state selection is complete
  function handleQuestionsComplete(stateAbbr) {
    const msg = buildChatInitialMessage(userVotes, stateAbbr);
    setChatKey((k) => k + 1);    // remount ChatTab so it starts fresh
    setChatInitialMsg(msg);
    setTab('chat');
  }

  const currentQuestion = questions.find((q) => q.id === selectedCat) || questions[0];
  const currentSubIssues = CATEGORY_SUBISSUES[selectedCat] || [];
  const subIssueLabel = currentSubIssues.find((s) => s.id === selectedSubIssue)?.label || '';
  const totalVotes = Object.keys(userVotes).length;

  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden">

      {/* ── Global Header ─────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-4 py-2 bg-white border-b border-slate-100 shadow-sm z-30 shrink-0 gap-3">

        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm">
            <span className="text-white text-sm font-black">P</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-black text-slate-900 tracking-tight leading-none">Pollis</h1>
            <p className="text-xs text-slate-400 leading-none">Democracy by the people</p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center bg-slate-100 rounded-xl p-1 gap-0.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer ${
                tab === t.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-white/60'
              }`}
            >
              <span>{t.icon}</span>
              <span className="hidden md:inline">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-800">847,293</p>
            <p className="text-xs text-slate-400 leading-none">responses</p>
          </div>
          {totalVotes > 0 && (
            <span className="bg-green-50 text-green-700 text-xs font-bold px-2 py-1 rounded-full border border-green-200">
              {totalVotes}/{questions.length}
            </span>
          )}
        </div>
      </header>

      {/* ── Share Your View ───────────────────────────────────────────── */}
      {tab === 'questions' && (
        <QuestionFlow
          questions={questions}
          userVotes={userVotes}
          onVote={handleVote}
          onComplete={handleQuestionsComplete}
        />
      )}

      {/* ── Ask PulseMap ──────────────────────────────────────────────── */}
      {tab === 'chat' && (
        <ChatTab key={chatKey} initialMessage={chatInitialMsg} />
      )}

      {/* ── Fact Check ────────────────────────────────────────────────── */}
      {tab === 'factcheck' && <FactCheckTab />}

      {/* ── Today's Pulse ─────────────────────────────────────────────── */}
      <div className={tab === 'todayspulse' ? 'flex flex-col flex-1 overflow-hidden' : 'hidden'}>
        <TodaysPulse />
      </div>

      {/* ── My Profile ────────────────────────────────────────────────── */}
      <div className={tab === 'profile' ? 'flex flex-col flex-1 overflow-hidden' : 'hidden'}>
        <MyProfile userVotes={userVotes} />
      </div>

      {/* ── Explore Map ───────────────────────────────────────────────── */}
      {tab === 'map' && (
        <div className="flex flex-col flex-1 overflow-hidden">

          {/* Category nav */}
          <nav className="flex items-center gap-1 px-4 py-2 bg-white border-b border-slate-100 overflow-x-auto shrink-0">
            {questions.map((q) => {
              const s = CATEGORY_STYLES[q.id] || {};
              const isActive = selectedCat === q.id;
              return (
                <button
                  key={q.id}
                  onClick={() => setSelectedCat(q.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition-all duration-200 cursor-pointer ${
                    isActive
                      ? s.active + ' border-current shadow-sm scale-[1.03]'
                      : 'text-slate-500 border-transparent hover:bg-slate-50 hover:border-slate-200 hover:scale-[1.03] hover:shadow-sm'
                  }`}
                >
                  {isActive && <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />}
                  <span>{q.emoji}</span>
                  <span>{q.category}</span>
                </button>
              );
            })}
          </nav>

          {/* Three-panel layout */}
          <div className="flex flex-1 overflow-hidden">

            {/* Left: sub-issue sidebar */}
            <SubIssuePanel
              categoryId={selectedCat}
              subIssues={currentSubIssues}
              selectedSubIssue={selectedSubIssue}
              onSelect={setSelectedSubIssue}
              question={currentQuestion}
            />

            {/* Center: map */}
            <div className="relative flex-1 overflow-hidden">
              <Map
                selectedSubIssue={selectedSubIssue}
                onStateClick={(abbr) => setSelectedState(abbr)}
              />
              <Legend subIssueLabel={subIssueLabel} />

              {/* Active sub-issue overlay */}
              <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-xl shadow-md px-3 py-2 z-10 max-w-xs">
                <p className="text-xs text-slate-400 font-medium">Showing</p>
                <p className="text-sm font-bold text-slate-800 leading-snug">
                  {currentQuestion.emoji} {subIssueLabel}
                </p>
              </div>

              <div className="absolute bottom-3 right-3 bg-white/80 backdrop-blur-sm rounded-lg px-3 py-1.5 z-10">
                <p className="text-xs text-slate-500">Click a state for full breakdown</p>
              </div>
            </div>

            {/* Right: state panel (on click) */}
            {selectedState && (
              <StatePanel
                stateAbbr={selectedState}
                categoryId={selectedCat}
                subIssues={currentSubIssues}
                onClose={() => setSelectedState(null)}
              />
            )}
          </div>
        </div>
      )}

    </div>
  );
}
