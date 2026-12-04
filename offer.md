# Get your product into Meta's Muse

Muse is Meta's AI agent: people ask it to book, order, track and schedule things, and it acts. It can browse a website, but browsing is the slow path. The fast path is a connector, and Meta's connector directory is still short.

I build the connector. You keep the listing.

## What you get

- A hosted MCP server on your own API, over HTTPS, with read and write split into separate scopes.
- Approval gates on anything that spends money or changes the real world: preview, then confirm, every time.
- A connector brief: the short machine-readable document an agent reads to know how to call you.
- An `llms.txt` at your root so other agents and directories can find you too.
- Per-connector privacy policy and terms drafts, plus a 512px icon built to the directory's spec.
- The directory submission packet: every field filled, with reviewer notes that pre-answer the questions about scopes, approval gates, test accounts and rate limits.
- Endpoint monitoring, and a test account set up so Meta's reviewers can run your flows.

## Two ways in

1. **Custom connector.** Any Muse user can ask their agent to connect to a service that has a public API or an MCP server. No Meta review, live the day I finish. This is the path that works on your timetable.
2. **Directory listing.** Meta reviews it, then it appears in Settings, then Connectors. Meta publishes no review timeline. I file it on day one and you keep earning from path one while it sits in the queue.

## Price

| Your situation | Build, one-off | Hosting and monitoring |
| --- | --- | --- |
| Clean REST API with an OpenAPI document | $500 | $50/mo |
| An API, awkward auth or no OpenAPI | $900 | $75/mo |
| No usable public API, needs a facade | quoted after I read your docs | $75/mo |

First two clients: $500 flat, any situation, in exchange for a line I can quote. Cancel hosting any month. You get the source either way.

Timeline: 2 to 4 working days from API access to a connector you can test.

## What I need from you

- API docs, a test key, and a sandbox if you have one.
- One technical contact who can answer a question inside a day.
- A logo, the product name, the company legal name.
- A decision on scope: which operations are read, which are write, which need a human to confirm.
- Your existing privacy policy and terms, so the connector pages match them.

## Honest limits

- Meta publishes no review SLA and no approval numbers. I have seen no public confirmation of a third-party directory approval. Treat the listing as upside, not as the plan.
- Meta can remove or change any connector at any time, and the connector terms let them.
- A connector makes your service reachable by an agent. It does not make the agent recommend you; that is Meta's editorial call.
- I am one developer, not an agency. If you need a security questionnaire answered by a compliance team, I am not the right fit.

## Proof

A working connector, source and demo, is here: https://muse-alert-relay.vercel.app

It is built the way yours would be: one read tool, one sensitive write behind a preview-and-confirm gate, a brief, an icon, privacy and terms drafts, and a script that proves the write actually landed.

## Contact

Mohamed Alaa · mohamedalaa0911@gmail.com
