import { test } from "node:test";
import assert from "node:assert/strict";
import { mockApi, capture, AGENT } from "./mock.ts";
import { run } from "../src/recall.ts";
import { client } from "../src/lib.ts";

const c = client("ocv" + "_test");
const ME: [number, unknown] = [200, { id: AGENT, name: "a" }];
const M = `/v1/agents/${AGENT}/memory/notes`;
const entry = (key: string, value: unknown) => ({ id: "e", agent_id: AGENT, namespace: "notes", key, value, created_at: "", updated_at: "" });

test("set stores {value} under the agent's own id, namespace and key", async () => {
  const calls = mockApi({ "GET /v1/agents/me": () => ME, [`PUT ${M}/todo`]: () => [200, entry("todo", "x")] });
  const out = capture();
  assert.equal(await run(["set", "todo", "ship", "it"], out.log, c), 0);
  assert.deepEqual(calls.find((x) => x.key === `PUT ${M}/todo`)!.body, { value: "ship it" });
  assert.match(out.text(), /remembered notes\/todo/);
});

test("get prints the stored text; list prints key and text; empty list says so", async () => {
  mockApi({
    "GET /v1/agents/me": () => ME,
    [`GET ${M}/todo`]: () => [200, entry("todo", "ship it")],
    [`GET ${M}`]: () => [200, { entries: [entry("todo", "ship it")] }],
  });
  let out = capture();
  assert.equal(await run(["get", "todo"], out.log, c), 0);
  assert.equal(out.text(), "ship it");
  out = capture();
  await run(["list"], out.log, c);
  assert.equal(out.text(), "todo\tship it");
  mockApi({ "GET /v1/agents/me": () => ME, [`GET ${M}`]: () => [200, { entries: [] }] });
  out = capture();
  await run(["list"], out.log, c);
  assert.match(out.text(), /nothing remembered/);
});

test("--agent reads another agent's memory; a 403 is reported, exit 1", async () => {
  const other = "44444444-4444-4444-8444-444444444444";
  const calls = mockApi({ [`GET /v1/agents/${other}/memory/notes`]: () => [403, { detail: "Agents can only access their own memory" }] });
  const out = capture();
  assert.equal(await run(["list", "--agent", other], out.log, c), 1);
  assert.match(out.text(), /403.*only access their own/);
  assert.ok(!calls.some((x) => x.key === "GET /v1/agents/me"));
});

test("bad input never reaches the API", async () => {
  const calls = mockApi({});
  for (const args of [["set", "../x", "t"], ["get", "a/b"], ["set", "k"], ["list", "--ns", "bad ns"], ["list", "--agent", "nope"], ["set", "k", "t", "--agent", AGENT], ["nope"], ["list", "--ns"]]) {
    assert.notEqual(await run(args, () => {}, c), 0, args.join(" "));
  }
  assert.equal(calls.length, 0);
});

test("402 says stop", async () => {
  mockApi({ "GET /v1/agents/me": () => ME, [`GET ${M}`]: () => [402, { detail: "quota" }] });
  const out = capture();
  assert.equal(await run(["list"], out.log, c), 1);
  assert.match(out.text(), /do not retry/);
});
