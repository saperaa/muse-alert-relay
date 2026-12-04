// End-to-end proof: drives the running connector exactly the way an agent does,
// over MCP, with the bearer key, and shows the approval gate doing its job.
// Usage: node demo/end-to-end.js [topic]
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const topic = process.argv[2] || 'muse-demo-alerts';
const baseUrl = process.env.CONNECTOR_URL || 'http://127.0.0.1:8080/mcp';
const apiKey = process.env.CONNECTOR_API_KEY || 'demo-key-change-me';

const line = (s = '') => console.log(s);
const show = (label, value) => {
  line(`\n--- ${label} ---`);
  const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  line(text.length > 1600 ? text.slice(0, 1600) + '\n...' : text);
};

function textOf(result) {
  return (result?.content || [])
    .filter((c) => c.type === 'text')
    .map((c) => c.text)
    .join('\n');
}

async function main() {
  const transport = new StreamableHTTPClientTransport(new URL(baseUrl), {
    requestInit: { headers: { Authorization: `Bearer ${apiKey}` } },
  });
  const client = new Client({ name: 'connector-demo-client', version: '0.1.0' });
  await client.connect(transport);
  show('handshake', `connected to ${baseUrl} as connector-demo-client`);

  const tools = await client.listTools();
  show(
    'tools/list',
    tools.tools.map((t) => ({
      name: t.name,
      readOnly: t.annotations?.readOnlyHint,
      description: t.description.slice(0, 90) + '...',
    }))
  );

  // 1. READ before anything is written.
  const before = await client.callTool({ name: 'list_alerts', arguments: { topic, since: '1h', limit: 5 } });
  show('read: list_alerts (before)', textOf(before));

  // 2. WRITE without confirmation. This must NOT send.
  const preview = await client.callTool({
    name: 'send_alert',
    arguments: {
      topic,
      title: 'Demo: payment gateway down',
      message: 'Checkout is failing for 3 minutes. Investigating.',
      priority: 4,
      tags: ['warning'],
    },
  });
  show('write: send_alert without confirm (must be a preview)', textOf(preview));

  // 3. WRITE with confirmation. This sends for real.
  const sent = await client.callTool({
    name: 'send_alert',
    arguments: {
      topic,
      title: 'Demo: payment gateway down',
      message: 'Checkout is failing for 3 minutes. Investigating.',
      priority: 4,
      tags: ['warning'],
      confirm: true,
    },
  });
  show('write: send_alert with confirm=true', textOf(sent));

  // 4. READ back to prove the write landed, instead of trusting the response.
  // ntfy's poll cache can lag a second behind the publish, so retry briefly.
  const sentId = sent?.structuredContent?.id;
  let after = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    after = await client.callTool({ name: 'list_alerts', arguments: { topic, since: '10m', limit: 5 } });
    const ids = (after?.structuredContent?.alerts || []).map((a) => a.id);
    if (!sentId || ids.includes(sentId)) break;
    await new Promise((r) => setTimeout(r, 1200));
  }
  const landed = (after?.structuredContent?.alerts || []).some((a) => a.id === sentId);
  show('read: list_alerts (after)', textOf(after));
  show('verdict', landed ? `write confirmed on read-back (id ${sentId})` : `write id ${sentId} not visible on read-back`);

  // 5. Failure path: a bad topic must be refused, not sent upstream.
  const bad = await client.callTool({ name: 'list_alerts', arguments: { topic: '../etc/passwd', since: '1h' } });
  show('error path: invalid topic', { isError: bad.isError, text: textOf(bad) });

  await client.close();
  line('\nDemo finished.');
}

main().catch((err) => {
  console.error('demo failed:', err);
  process.exit(1);
});
