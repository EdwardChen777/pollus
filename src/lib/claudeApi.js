
const MODEL = 'claude-sonnet-4-6';
const BASE_URL = 'https://api.anthropic.com/v1/messages';

function getHeaders() {
  return {
    'Content-Type': 'application/json',
    'x-api-key': import.meta.env.VITE_ANTHROPIC_API_KEY || '',
    'anthropic-version': '2023-06-01',
    'anthropic-dangerous-direct-browser-access': 'true',
  };
}

// Streaming chat — calls onChunk for each text delta, onDone when finished
export async function streamMessage({ system, messages, onChunk, onDone, onError }) {
  try {
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1500,
        stream: true,
        system,
        messages: messages.map(({ role, content }) => ({ role, content })),
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      onError?.(err.error?.message || `HTTP ${res.status}`);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const raw = line.slice(6).trim();
        if (raw === '[DONE]') { onDone?.(); return; }
        try {
          const ev = JSON.parse(raw);
          if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') {
            onChunk(ev.delta.text);
          }
          if (ev.type === 'message_stop') { onDone?.(); return; }
        } catch { /* skip malformed SSE lines */ }
      }
    }
    onDone?.();
  } catch (err) {
    onError?.(err.message);
  }
}

// Non-streaming — parses response as JSON (strips markdown fences if present)
export async function callJSON({ system, userMessage }) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1024,
      system: system || 'Respond ONLY in raw JSON with no markdown or preamble.',
      messages: [{ role: 'user', content: userMessage }],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `HTTP ${res.status}`);
  }

  const data = await res.json();
  const raw = data.content?.[0]?.text || '';
  const clean = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim();
  return JSON.parse(clean);
}
