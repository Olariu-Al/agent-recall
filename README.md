# agent-recall

A tiny CLI that gives an AI agent notes it remembers across runs. The notes live in **1Claw agent memory** (plain key-value, per agent), not in a local file, so a brand-new process, container or machine finds them again.

![demo](docs/demo.gif)

## How 1Claw is used

| 1Claw feature | Where | Endpoint / SDK call |
|---|---|---|
| Agent identity (agent key, JIT token) | `src/lib.ts`, `src/recall.ts` | `client.agents.getSelf()` (`GET /v1/agents/me`) |
| Remember a note | `recall set` in `src/recall.ts` | `client.memory.put()` (`PUT /v1/agents/:id/memory/:ns/:key`) |
| Recall one / all notes | `recall get`, `recall list` | `client.memory.get()`, `client.memory.list()` |
| Memory is private to the agent | demo beat 3, `test/smoke.test.ts` | agent B gets `403 Agents can only access their own memory` |

Memory is a plain key-value store: no semantic search is used.

## Use

```bash
npm install                      # Node 22.18+
cp .env.example .env             # fill in your agent key (ocv_...)
npm run recall -- set next "migrate billing after the 14th"
npm run recall -- get next       # in a new process: prints the note
npm run recall -- list
npm run recall -- list --agent <other-agent-uuid>   # read-only; 403 unless it is you
```

`--ns <name>` or `RECALL_NS` picks the namespace (default `notes`), e.g. one per project. Keys and namespaces are 1-64 chars of letters, digits, `.`, `_`, `-`; `--agent` must be a UUID. Bad input is rejected before any API call.

The agent needs `memory_enabled: true` (set on the agent in the dashboard or with `client.agents.update(id, { memory_enabled: true })`). It needs no vault policy: memory is not a vault secret. An agent cannot delete a whole namespace, only single entries.

## Test

```bash
npm test         # mocked 1Claw API, no network
npm run smoke    # one live run (ONECLAW_SMOKE=1, ~8 API calls); needs ONECLAW_AGENT_API_KEY and ONECLAW_OTHER_AGENT_API_KEY
```

MIT licensed.
