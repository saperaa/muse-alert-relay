# Alert Relay — a Muse connector, built end to end

A working connector for Meta's Muse agent: an MCP server over streamable HTTP that gives the agent one read tool and one approval-gated write tool, plus the documentation Muse's connector review asks for.

The upstream here is [ntfy](https://ntfy.sh), a public notification service, so the demo needs no signup and the write has a real effect (a notification lands on a subscribed device). For a customer, `src/ntfy.js` is the only file that changes: their endpoints, their auth, their error codes.

## Run it

```bash
npm install
npm run brief          # regenerate brief.json from the tool registry
CONNECTOR_API_KEY=your-key npm start
```

Then in another shell:

```bash
CONNECTOR_API_KEY=your-key node demo/end-to-end.js my-demo-topic
```

The demo drives the server exactly the way an agent does: handshake, `tools/list`, a read, a write that must not fire, the same write with `confirm: true`, a read-back proving it landed, and a refused bad input.

## Endpoints

| Path | What it is |
| --- | --- |
| `POST /mcp` | MCP over streamable HTTP, stateless. Bearer auth required. |
| `GET /brief.json` | Connector brief: purpose, tools, read/write split, errors, rate limits. |
| `GET /tools` | Same tool list as plain JSON, for humans. |
| `GET /llms.txt` | Agent-readable summary for discovery. |
| `GET /health` | Liveness. |
| `GET /` | One-page demo page. |

## Why it is shaped this way

Meta's connector guidelines ask for a connector that finishes the task, adds something the browser cannot do, splits read from write, and gates anything consequential. This build maps to that one for one:

- **Read/write split.** `list_alerts` is `readOnlyHint: true`. `send_alert` is a sensitive write and its first call returns a preview with `sent: false`.
- **Approval gate.** Nothing publishes without a second call carrying `confirm: true`. There is no `always allow` path in the tool itself.
- **Proof of the write.** The tool returns the upstream message id, and the demo reads it back rather than trusting the response.
- **Honest failures.** Errors carry a code (`invalid_topic`, `upstream_timeout`, `upstream_429`) and say whether a retry is safe. Reads retry once on transport failure; writes never retry, because a duplicate alert is worse than a failed one.
- **No secrets in prompts.** The bearer key lives in the agent's credential store. An upstream token, if the customer needs one, is attached server-side and never exposed to the agent.
- **Input validation instead of escaping.** Topic names are checked against a strict pattern, so no user-supplied string can reshape the upstream URL.
- **One registry, no drift.** `src/tools.js` generates the MCP tools, `brief.json`, and `/tools`, so the published contract cannot disagree with the running code.

## Files

```
src/config.js        env config, topic validation, typed ToolError
src/ntfy.js          upstream client: poll (read), publish (write), timeouts, error mapping
src/tools.js         tool registry: schemas, classifications, handlers
src/brief.js         connector brief generator
src/server.js        express + MCP transport + auth + discovery endpoints
demo/end-to-end.js   MCP client that proves the whole flow
public/              demo page, icon, llms.txt
privacy.md           privacy policy draft
terms.md             product terms draft
```

## Deploy

Any Node host that terminates HTTPS works. Dockerfile included:

```bash
docker build -t alert-relay .
docker run -p 8080:8080 -e CONNECTOR_API_KEY=... alert-relay
```

Free tiers that fit: Render, Fly.io, Railway. The server holds no state, so it scales to zero between calls.

## Limits of this demo

- One upstream, one topic per call, plain text only.
- No OAuth, no per-user accounts: this is the API-key shape. A customer whose users each connect their own account needs the OAuth variant, which is the same server plus an authorize/callback pair and per-user token storage.
- No tests beyond the end-to-end script.
