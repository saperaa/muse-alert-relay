import express from 'express';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { config, ToolError } from './config.js';
import { TOOLS } from './tools.js';
import { buildBrief } from './brief.js';

const app = express();
app.use(express.json({ limit: '256kb' }));
app.use(express.static(new URL('../public', import.meta.url).pathname));

// ---- auth ---------------------------------------------------------------
// Muse keeps the key in its Secure Credentials Store and sends it as a bearer
// token. Every MCP call is refused without it, so the write tool can never be
// reached by an unauthenticated caller.
function requireKey(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token || token !== config.apiKey) {
    res.status(401).json({ error: 'unauthorized', message: 'Missing or invalid connector key.' });
    return;
  }
  next();
}

// ---- MCP over streamable HTTP ------------------------------------------
// Stateless: one server+transport per request, no session to keep alive. That
// is the right shape for an agent platform, where calls arrive from many
// conversations and no client owns a socket.
function buildServer() {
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

// ---- discovery / documentation endpoints -------------------------------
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

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'server_error' });
});

app.listen(config.port, () => {
  console.log(`muse-alert-relay listening on :${config.port}`);
  console.log(`upstream: ${config.upstreamBaseUrl}`);
});
