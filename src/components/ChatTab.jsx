import { useState, useEffect, useRef } from 'react';
import { streamMessage } from '../lib/claudeApi';
import { states, nationalAverages, questions, CATEGORY_SUBISSUES } from '../data/mockData';

const SUGGESTIONS = [
  "What do most Americans agree on regardless of party?",
  "Generate a policy brief for Massachusetts",
  "What's the top concern in Southern states?",
  "Where is opinion most divided on education?",
];

const CONSENSUS_PROMPT =
  "Looking at the full dataset, what are 4–5 things that Americans broadly agree on across party lines? For each one, tell me the average concern level and whether it holds across red, blue, and purple states.";

// Build a compact system prompt embedding the full dataset
function buildSystemPrompt() {
  const subIssueMap = Object.fromEntries(
    Object.entries(CATEGORY_SUBISSUES).map(([catId, defs]) => [
      catId,
      defs.map(({ id, label }) => ({ id, label })),
    ])
  );

  const compactStates = Object.fromEntries(
    Object.entries(states).map(([abbr, s]) => {
      const scores = {};
      for (const [k, v] of Object.entries(s)) {
        if (typeof v === 'number') scores[k] = v;
      }
      return [abbr, { name: s.name, ...scores }];
    })
  );

  const dataset = JSON.stringify({
    categories: questions.map((q) => ({
      id: q.id,
      name: q.category,
      question: q.text,
      subIssues: subIssueMap[q.id] || [],
    })),
    nationalAverages,
    states: compactStates,
  });

  return `You are PulseMap's AI assistant. You have access to the following US public opinion dataset (values = % of people who consider the issue a serious concern, scale 0–100):

${dataset}

Answer conversationally but concisely. When relevant, cite specific numbers from the dataset. You can find consensus across party lines, generate policy briefs, and explain what communities care about most.`;
}

const SYSTEM_PROMPT = buildSystemPrompt();

export default function ChatTab({ initialMessage }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  // Always-fresh reference to current messages (avoids stale closure in sendMessage)
  const messagesRef = useRef([]);
  messagesRef.current = messages;

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send initial message once on mount
  useEffect(() => {
    if (initialMessage) {
      sendMessage(initialMessage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function sendMessage(text) {
    const trimmed = text?.trim();
    if (!trimmed || loading) return;

    // Build API history from current non-streaming messages
    const history = messagesRef.current
      .filter((m) => !m.streaming)
      .map(({ role, content }) => ({ role, content }));

    const apiHistory = [...history, { role: 'user', content: trimmed }];

    setMessages([
      ...apiHistory,
      { role: 'assistant', content: '', streaming: true },
    ]);
    setInput('');
    setLoading(true);

    let accumulated = '';

    await streamMessage({
      system: SYSTEM_PROMPT,
      messages: apiHistory,
      onChunk: (chunk) => {
        accumulated += chunk;
        setMessages((prev) => [
          ...prev.slice(0, -1),
          { role: 'assistant', content: accumulated, streaming: true },
        ]);
      },
      onDone: () => {
        setMessages((prev) => [
          ...prev.slice(0, -1),
          { role: 'assistant', content: accumulated, streaming: false },
        ]);
        setLoading(false);
        inputRef.current?.focus();
      },
      onError: (err) => {
        setMessages((prev) => [
          ...prev.slice(0, -1),
          {
            role: 'assistant',
            content: `⚠️ Something went wrong: ${err}. Check your VITE_ANTHROPIC_API_KEY in .env.local.`,
            streaming: false,
          },
        ]);
        setLoading(false);
      },
    });
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-slate-50">

      {/* Message area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center flex-1 py-12">
            <div className="text-5xl mb-4">💬</div>
            <h2 className="text-xl font-black text-slate-800 mb-1">Ask PulseMap</h2>
            <p className="text-sm text-slate-500 mb-8 text-center max-w-xs">
              Ask anything about US public opinion, policy, or regional trends
            </p>
            <div className="flex flex-wrap gap-2 justify-center max-w-xl">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="px-4 py-2 bg-white text-sm text-slate-700 border border-slate-200 rounded-full hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 hover:scale-105 hover:shadow-md transition-all duration-200 cursor-pointer shadow-sm"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-black shrink-0 mt-1">
                P
              </div>
            )}

            <div
              className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-sm'
                  : 'bg-white text-slate-800 border border-slate-100 shadow-sm rounded-bl-sm'
              }`}
            >
              {m.streaming && m.content === '' ? (
                <div className="flex gap-1.5 items-center h-4">
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  ))}
                </div>
              ) : (
                <span>{m.content}</span>
              )}
            </div>
          </div>
        ))}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="bg-white border-t border-slate-100 px-4 pt-3 pb-4 shrink-0">
        {/* Consensus button */}
        <button
          onClick={() => sendMessage(CONSENSUS_PROMPT)}
          disabled={loading}
          className="w-full mb-3 py-2 px-4 rounded-xl border-2 border-dashed border-blue-200 text-blue-600 text-sm font-semibold hover:bg-blue-50 hover:border-blue-300 hover:scale-[1.01] transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          🤝 Find Consensus — What do Americans agree on across party lines?
        </button>

        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about public opinion, policy, or regional trends…"
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:opacity-60 disabled:bg-slate-50"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 hover:scale-105 active:scale-95 text-white text-sm font-bold rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 shrink-0"
          >
            {loading ? '…' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
}
