import express from 'express';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { config, ToolError } from './config.js';
import { TOOLS } from './tools.js';
import { buildBrief } from './brief.js';

export function buildServer() {
  const server = new McpServer(
    { name: 'muse-alert-relay', version: '0.1.0' },
    {
      instructions:
        'Alert Relay lets you read recent alerts and publish a new one. Sending is a sensitive write: it reaches real people, so preview first, then confirm.',
    }
  );

  for (const tool of TOOLS) {
    server.registerTool(
      tool.name,
      {
        title: tool.title,
        description: tool.description,
        inputSchema: tool.inputSchema,
        annotations: {
          title: tool.title,
          readOnlyHint: tool.classification === 'read',
          destructiveHint: false,
          openWorldHint: true,
        },
      },
      async (args) => {
        try {
          return await tool.handler(args);
        } catch (err) {
          const code = err instanceof ToolError ? err.code : 'internal_error';
          const retryable = err instanceof ToolError ? err.retryable : false;
          return {
            isError: true,
            content: [
              {
                type: 'text',
                text: `${code}: ${err.message}${retryable ? ' (safe to retry)' : ''}`,
              },
            ],
          };
        }
      }
    );
  }

  return server;
}

// The HTTP surface. Same app runs locally (src/server.js) and on a serverless
// host (api/index.js), so there is one implementation to keep honest.
export const app = express();
app.use(express.json({ limit: '256kb' }));
app.use(express.static(new URL('../public', import.meta.url).pathname));

function requireKey(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token || token !== config.apiKey) {
    res.status(401).json({ error: 'unauthorized', message: 'Missing or invalid connector key.' });
    return;
  }
  next();
}

app.post('/mcp', requireKey, async (req, res) => {
  const server = buildServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on('close', () => {
    transport.close();
    server.close();
  });
  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    console.error('mcp error', err);
    if (!res.headersSent) res.status(500).json({ error: 'mcp_failure', message: err.message });
  }
});

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'muse-alert-relay', version: '0.1.0' });
});

app.get('/tools', (_req, res) => {
  res.json(
    TOOLS.map((t) => ({
      name: t.name,
      title: t.title,
      classification: t.classification,
      sensitive: t.sensitive,
      description: t.description,
      output: t.output,
    }))
  );
});

app.get('/brief.json', (_req, res) => {
  res.json(buildBrief());
});

export default app;
