// Runtime configuration. Everything is env-driven so the same image can be
// pointed at a customer's own service without a code change.
export const config = {
  port: Number(process.env.PORT || 8080),

  // The upstream service this connector wraps. ntfy.sh is the demo instance;
  // for a real customer this becomes their API base URL.
  upstreamBaseUrl: (process.env.UPSTREAM_BASE_URL || 'https://ntfy.sh').replace(/\/+$/, ''),

  // Bearer token Muse stores in its Secure Credentials Store and sends on every
  // call. A connector must never work without one: an unauthenticated write tool
  // is an open relay.
  apiKey: process.env.CONNECTOR_API_KEY || 'demo-key-change-me',

  // ntfy requires no auth for public topics. When a customer's service does,
  // set UPSTREAM_TOKEN and it is attached server-side, never exposed to Muse.
  upstreamToken: process.env.UPSTREAM_TOKEN || '',

  // Safety rails.
  maxMessageChars: Number(process.env.MAX_MESSAGE_CHARS || 4000),
  maxListResults: Number(process.env.MAX_LIST_RESULTS || 50),

  // Optional: restrict every tool to topics with this prefix. The public demo
  // sets it so a stranger cannot use the demo endpoint as an open relay.
  topicPrefix: process.env.ALLOWED_TOPIC_PREFIX || '',
  // Generous enough for a cold DNS and TLS handshake in a fresh process.
  upstreamTimeoutMs: Number(process.env.UPSTREAM_TIMEOUT_MS || 20000),
};

// Topic names become part of a URL path, so they are validated rather than
// escaped. This is the SSRF guard: no slashes, no dots, no scheme, no creds.
export const TOPIC_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

export function assertTopic(topic) {
  if (typeof topic !== 'string' || !TOPIC_PATTERN.test(topic)) {
    throw new ToolError(
      'invalid_topic',
      'Topic must be 1-64 characters of letters, digits, hyphen or underscore.',
      false
    );
  }
  if (config.topicPrefix && !topic.startsWith(config.topicPrefix)) {
    throw new ToolError(
      'topic_not_allowed',
      `This deployment only allows topics starting with "${config.topicPrefix}".`,
      false
    );
  }
  return topic;
}

export class ToolError extends Error {
  constructor(code, message, retryable = false) {
    super(message);
    this.code = code;
    this.retryable = retryable;
  }
}
