// The one live test (ONECLAW_SMOKE=1, real keys in .env). About 8 API calls.
// Agent A stores and reads a note, and agent B is refused when it reads A's memory.
import { test } from "node:test";
import assert from "node:assert/strict";
import { run } from "../src/recall.ts";
import { client, must, need } from "../src/lib.ts";

test("live: remember, recall, and another agent is refused", { skip: process.env.ONECLAW_SMOKE !== "1" }, async () => {
  const ns = ["--ns", "smoke-test"];
  const out: string[] = [];
  assert.equal(await run(["set", "note", "hello", "recall", ...ns], (s) => out.push(s)), 0, out.join("\n"));
  const got: string[] = [];
  assert.equal(await run(["get", "note", ...ns], (s) => got.push(s)), 0);
  assert.equal(got[0], "hello recall");
  const a = client(need("ONECLAW_AGENT_API_KEY", "ocv_"));
  const id = must("self", await a.agents.getSelf()).id;
  const refused: string[] = [];
  const b = client(need("ONECLAW_OTHER_AGENT_API_KEY", "ocv_"));
  assert.equal(await run(["get", "note", "--agent", id, ...ns], (s) => refused.push(s), b), 1);
  assert.match(refused.join(), /403/);
  must("cleanup", await a.memory.delete(id, "smoke-test", "note"));
});
