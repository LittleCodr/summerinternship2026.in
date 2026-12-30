/** Stand-ins for tests: Cloudflare's database on Node's own SQLite, and signed sign-in tokens. */
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export function fakeDb() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  const statement = (sql, values = []) => {
    const s = db.prepare(sql);
    const go = (f) => s[f](...values);
    return { bind: (...v) => statement(sql, v), first: async () => go("get") ?? null, all: async () => ({ results: go("all") }), run: async () => ({ meta: { changes: Number(go("run").changes) } }) };
  };
  return { prepare: statement, batch: async (list) => { db.exec("BEGIN"); try { const out = []; for (const s of list) out.push(await s.run()); db.exec("COMMIT"); return out; } catch (e) { db.exec("ROLLBACK"); throw e; } }, raw: db };
}

const b64 = (v) => Buffer.from(v).toString("base64url");
export async function signer() {
  const algorithm = { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" };
  const pair = await crypto.subtle.generateKey(algorithm, true, ["sign", "verify"]);
  const jwk = { ...(await crypto.subtle.exportKey("jwk", pair.publicKey)), kid: "k1" };
  const token = async (claims = {}) => {
    const now = Math.floor(Date.now() / 1000);
    const text = `${b64(JSON.stringify({ alg: "RS256", kid: "k1" }))}.${b64(JSON.stringify({ aud: "internshipshub-in", iss: "https://securetoken.google.com/internshipshub-in", sub: "u1", iat: now, exp: now + 600, email: "student@example.com", email_verified: true, ...claims }))}`;
    return `${text}.${b64(await crypto.subtle.sign(algorithm.name, pair.privateKey, new TextEncoder().encode(text)))}`;
  };
  return { jwk, token };
}
