import { config, ToolError } from './config.js';

// Thin client for the upstream service. In a customer build this file is the
// only thing that changes: their endpoints, their auth, their error codes.

function authHeaders() {
  const headers = { 'User-Agent': 'muse-alert-relay/0.1 (+connector)' };
  if (config.upstreamToken) headers.Authorization = `Bearer ${config.upstreamToken}`;
  return headers;
}

async function request(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.upstreamTimeoutMs);
  let res;
  try {
    res = await fetch(url, { ...options, signal: controller.signal, headers: { ...authHeaders(), ...(options.headers || {}) } });
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      throw new ToolError('upstream_timeout', `Upstream did not answer within ${config.upstreamTimeoutMs}ms.`, true);
    }
    throw new ToolError('upstream_unreachable', `Could not reach upstream: ${err.message}`, true);
  }
  clearTimeout(timer);
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    const retryable = res.status === 429 || res.status >= 500;
    throw new ToolError(
      `upstream_${res.status}`,
      `Upstream returned ${res.status}. ${body.slice(0, 300)}`.trim(),
      retryable
    );
  }
  return res;
}

// READ. ntfy's poll endpoint streams newline-delimited JSON, one object per
// message. We stop at the requested limit and never buffer the whole topic.
export async function pollMessages({ topic, since, limit }) {
  const url = `${config.upstreamBaseUrl}/${topic}/json?poll=1&since=${encodeURIComponent(since)}`;
  // Reads are idempotent, so one retry on a transport failure is safe here.
  // Writes are never retried: a duplicate alert is worse than a failed one.
  let res;
  try {
    res = await request(url, { headers: { Accept: 'application/x-ndjson' } });
  } catch (err) {
    if (err instanceof ToolError && err.retryable) {
      res = await request(url, { headers: { Accept: 'application/x-ndjson' } });
    } else {
      throw err;
    }
  }

  const messages = [];
  const decoder = new TextDecoder();
  let buffer = '';
  for await (const chunk of res.body) {
    buffer += decoder.decode(chunk, { stream: true });
    let idx;
    while ((idx = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (!line) continue;
      const parsed = safeParse(line);
      if (!parsed || parsed.event !== 'message') continue;
      messages.push(shapeMessage(parsed));
      if (messages.length >= limit) return messages;
    }
  }
  if (buffer.trim()) {
    const parsed = safeParse(buffer.trim());
    if (parsed && parsed.event === 'message') messages.push(shapeMessage(parsed));
  }
  return messages;
}

function safeParse(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
}

function shapeMessage(m) {
  return {
    id: m.id,
    at: m.time ? new Date(m.time * 1000).toISOString() : null,
    title: m.title || null,
    message: m.message || '',
    priority: m.priority ?? null,
    tags: Array.isArray(m.tags) ? m.tags : [],
  };
}

// WRITE. Publishes one notification. Returns the upstream id so the caller can
// prove the write happened instead of assuming it did.
export async function publishMessage({ topic, message, title, priority, tags }) {
  const headers = { 'Content-Type': 'text/plain; charset=utf-8' };
  if (title) headers.Title = encodeHeader(title);
  if (priority) headers.Priority = String(priority);
  if (tags?.length) headers.Tags = tags.map(encodeHeader).join(',');

  const res = await request(`${config.upstreamBaseUrl}/${topic}`, {
    method: 'POST',
    headers,
    body: message,
  });
  const body = await res.json().catch(() => ({}));
  return {
    id: body.id || null,
    topic: body.topic || topic,
    at: body.time ? new Date(body.time * 1000).toISOString() : new Date().toISOString(),
  };
}

// ntfy headers are latin-1; keep non-ASCII titles from breaking the request.
function encodeHeader(value) {
  return String(value).replace(/[^\x20-\x7E]/g, '');
}
