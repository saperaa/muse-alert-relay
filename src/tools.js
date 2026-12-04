import { z } from 'zod';
import { config, assertTopic, ToolError } from './config.js';
import { pollMessages, publishMessage } from './ntfy.js';

// One registry drives the MCP tools, the connector brief, and the docs, so the
// published contract cannot drift from the running code. This is the part a
// reviewer at Meta checks: read vs write, what is sensitive, what each tool
// returns, and how failures look.
export const TOOLS = [
  {
    name: 'list_alerts',
    title: 'List recent alerts',
    classification: 'read',
    sensitive: false,
    description:
      'Read the most recent alerts published to a topic. Use this to check what has already been sent, or to confirm a notification you just published actually arrived.',
    inputSchema: {
      topic: z.string().describe('Alert topic name, letters/digits/hyphen/underscore, e.g. "shop-orders".'),
      since: z
        .string()
        .optional()
        .describe('How far back to read: "10m", "2h", "all", or a unix timestamp. Default "1h".'),
      limit: z.number().int().min(1).max(50).optional().describe('Maximum alerts to return. Default 10.'),
    },
    output: {
      type: 'array',
      items: {
        id: 'string',
        at: 'ISO 8601 timestamp',
        title: 'string|null',
        message: 'string',
        priority: 'number|null',
        tags: 'string[]',
      },
    },
    async handler({ topic, since = '1h', limit = 10 }) {
      assertTopic(topic);
      const capped = Math.min(limit, config.maxListResults);
      const messages = await pollMessages({ topic, since, limit: capped });
      return {
        content: [
          {
            type: 'text',
            text: messages.length
              ? messages.map((m) => `[${m.at}] ${m.title ? m.title + ' - ' : ''}${m.message}`).join('\n')
              : `No alerts on "${topic}" in the last ${since}.`,
          },
        ],
        structuredContent: { topic, count: messages.length, alerts: messages },
      };
    },
  },
  {
    name: 'send_alert',
    title: 'Send an alert notification',
    classification: 'sensitive_write',
    sensitive: true,
    description:
      'Publish one alert to a topic, which delivers a real notification to whoever is subscribed. This reaches the outside world, so it needs a preview and an explicit confirmation: call once without confirm to get the exact text that would be sent, then call again with confirm=true.',
    inputSchema: {
      topic: z.string().describe('Alert topic to publish to, e.g. "shop-orders".'),
      message: z.string().min(1).describe('Alert body, plain text.'),
      title: z.string().optional().describe('Short headline shown on the notification.'),
      priority: z
        .number()
        .int()
        .min(1)
        .max(5)
        .optional()
        .describe('1 min, 3 default, 5 urgent (urgent bypasses quiet hours on the device).'),
      tags: z.array(z.string()).max(5).optional().describe('Up to 5 short tags, e.g. ["warning"].'),
      confirm: z
        .boolean()
        .optional()
        .describe('Must be true to actually send. Omit or false to get a preview only.'),
    },
    output: {
      type: 'object',
      fields: {
        sent: 'boolean',
        preview: 'boolean',
        id: 'string|null - upstream message id, proof the write happened',
        topic: 'string',
        at: 'ISO 8601 timestamp',
      },
    },
    async handler({ topic, message, title, priority, tags, confirm = false }) {
      assertTopic(topic);
      if (message.length > config.maxMessageChars) {
        throw new ToolError('message_too_long', `Message is ${message.length} characters, limit ${config.maxMessageChars}.`, false);
      }

      // Approval gate. Nothing is sent until the caller has seen this exact
      // preview and asked again with confirm=true.
      if (!confirm) {
        return {
          content: [
            {
              type: 'text',
              text:
                `Preview only, nothing sent.\n\nTo: ${topic}\n` +
                (title ? `Title: ${title}\n` : '') +
                (priority ? `Priority: ${priority}\n` : '') +
                (tags?.length ? `Tags: ${tags.join(', ')}\n` : '') +
                `\n${message}\n\n` +
                'Confirm to publish this alert.',
            },
          ],
          structuredContent: { sent: false, preview: true, id: null, topic, at: null },
        };
      }

      const result = await publishMessage({ topic, message, title, priority, tags });
      return {
        content: [
          {
            type: 'text',
            text: `Sent to ${result.topic} at ${result.at} (id ${result.id || 'unknown'}).`,
          },
        ],
        structuredContent: { sent: true, preview: false, ...result },
      };
    },
  },
];
