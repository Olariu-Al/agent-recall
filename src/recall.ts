// recall set <key> <text> | get <key> | list   [--ns <namespace>] [--agent <uuid>, get/list only]
// The agent's notes live in 1Claw agent memory (plain key-value), so a fresh process finds them again.
import { client, must, name, need, uuid, type Client } from "./lib.ts";

const USAGE = "usage: recall set <key> <text> | get <key> | list  [--ns <namespace>] [--agent <uuid>]";

function flag(args: string[], f: string): string | undefined {
  const i = args.indexOf(f);
  if (i < 0) return undefined;
  const [, v] = args.splice(i, 2);
  if (!v) throw new Error(`${f} needs a value`);
  return v;
}

export async function run(argv: string[], log: (s: string) => void, c: Client = client(need("ONECLAW_AGENT_API_KEY", "ocv_"))): Promise<number> {
  const args = [...argv];
  try {
    const ns = name("namespace", flag(args, "--ns") ?? process.env.RECALL_NS ?? "notes");
    const other = flag(args, "--agent");
    const [cmd, ...rest] = args;
    if (!["set", "get", "list"].includes(cmd) || (cmd === "set" ? rest.length < 2 : cmd === "get" ? rest.length !== 1 : rest.length)) {
      log(USAGE);
      return 2;
    }
    if (cmd === "set" && other) throw new Error("--agent is read-only: an agent writes only its own memory");
    const key = cmd === "list" ? "" : name("key", rest[0]);
    const agentId = other ? uuid("--agent", other) : must("identify agent", await c.agents.getSelf()).id;

    if (cmd === "set") {
      must(`set ${key}`, await c.memory.put(agentId, ns, key, { value: rest.slice(1).join(" ") }));
      log(`remembered ${ns}/${key}`);
    } else if (cmd === "get") {
      const e = must(`get ${key}`, await c.memory.get(agentId, ns, key));
      log(String(e.value));
    } else {
      const { entries } = must("list", await c.memory.list(agentId, ns));
      for (const e of entries) log(`${e.key}\t${String(e.value)}`);
      if (!entries.length) log(`(nothing remembered in ${ns})`);
    }
    return 0;
  } catch (e) {
    log(`error: ${(e as Error).message}`);
    return 1;
  }
}

if (import.meta.main) process.exit(await run(process.argv.slice(2), console.log));
