import { createClient, type OneclawResponse } from "@1claw/sdk";

export type Client = ReturnType<typeof createClient>;

export const client = (apiKey: string): Client =>
  createClient({ baseUrl: process.env.ONECLAW_BASE_URL ?? "https://api.1claw.co", apiKey });

export function need(name: string, prefix = ""): string {
  const v = process.env[name];
  if (!v || !v.startsWith(prefix)) throw new Error(`Set ${name}${prefix && ` (${prefix}...)`} in .env`);
  return v;
}

const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/; // keys and namespaces become URL path segments
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function name(label: string, v: string | undefined): string {
  if (!v || !NAME.test(v)) throw new Error(`${label} must be 1-64 chars of letters, digits, . _ - (got ${JSON.stringify(v)})`);
  return v;
}

export function uuid(label: string, v: string): string {
  if (!UUID.test(v)) throw new Error(`${label} must be a UUID`);
  return v;
}

export function must<T>(label: string, res: OneclawResponse<T>): T {
  if (res.error) {
    const hint = res.meta?.status === 402 ? " (quota or payment: stop, do not retry)" : "";
    throw new Error(`${label} failed (${res.meta?.status})${hint}: ${res.error.detail ?? res.error.message}`);
  }
  return res.data as T;
}
