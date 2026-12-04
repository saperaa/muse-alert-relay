import { TOOLS } from './tools.js';
import { config } from './config.js';

// Zod wraps optionals, so unwrap to name the real type in the brief.
function describeInput(schema) {
  let s = schema;
  while (s?._def?.type === 'optional' || s?._def?.type === 'default') s = s._def.innerType || s;
  const kind = s?._def?.type || 'string';
  const type = ['number', 'int', 'float'].includes(kind)
    ? 'number'
    : kind === 'boolean'
      ? 'boolean'
      : kind === 'array'
        ? 'array'
        : 'string';
  const required = typeof schema?.isOptional === 'function' ? !schema.isOptional() : true;
  return { type, required, description: schema?.description || '' };
}

// The connector brief is the short machine-readable document an agent reads to
// understand what this connector does and how to call it. Meta's submission
// asks for exactly this material: purpose, inputs and outputs, read/write
// classification, sensitive designations, errors, rate limits.
export function buildBrief() {
  return {
    schema: 'muse-connector-brief/1',
    name: 'Alert Relay',
    version: '0.1.0',
    summary:
      'Read and publish operational alerts. Turns "tell me when something happens" and "alert the team" into two tools an agent can use.',
    category: 'Notifications and on-call',
    transport: {
      type: 'mcp',
      protocol: 'streamable-http',
      endpoint: '/mcp',
      auth: 'bearer',
      credential_note: 'The bearer key is stored in the Muse Secure Credentials Store and never appears in prompts.',
    },
    upstream: {
      service: 'ntfy',
      base_url: config.upstreamBaseUrl,
      auth: config.upstreamToken ? 'server-side token, not exposed to the agent' : 'public topics, no upstream auth',
    },
    tools: TOOLS.map((t) => ({
      name: t.name,
      title: t.title,
      description: t.description,
      classification: t.classification,
      sensitive: t.sensitive,
      approval: t.sensitive ? 'preview, then confirm=true. Never auto-approved.' : 'none, read only',
      inputs: Object.entries(t.inputSchema).map(([key, schema]) => ({
        name: key,
        ...describeInput(schema),
      })),
      output: t.output,
      errors: [
        'invalid_topic: the topic name is not letters, digits, hyphen or underscore',
        'upstream_timeout / upstream_unreachable: upstream did not answer, safe to retry',
        'upstream_429 / upstream_5xx: upstream refused or failed, safe to retry',
        'message_too_long: message exceeds the configured limit',
      ],
      rate_limits: {
        client_side: 'one request per call, 10s upstream timeout, 50 results per read',
        upstream: 'ntfy.sh: 60 requests per visitor per minute, burst 60, by IP',
      },
    })),
    example_prompts: [
      'What alerts came in on shop-orders in the last hour?',
      'Send an urgent alert to shop-orders saying the payment gateway is down.',
      'Check whether the alert I just sent actually arrived.',
    ],
    limits: [
      'One topic per call.',
      'Plain text only, no attachments.',
      'Does not manage subscriptions or topic permissions.',
    ],
    contact: {
      maintainer: 'Mohamed Alaa',
      support: 'support email to be added before submission',
    },
  };
}
