/**
 * Deadline reminders. Answers /api/reminders on the site, and sends the emails that are due each morning.
 * Addresses come from the person's sign-in, and titles and dates come from the site's own listings, never from the request.
 */
import { SHARDS, shardOf } from "../src/lib/shard.mjs";
import { whoIs, type Person } from "./auth.ts";
import { confirmEmail, reminderEmail, send, SITE, type Due } from "./emails.ts";

type Statement = { bind(...v: unknown[]): Statement; first<T>(): Promise<T | null>; all<T>(): Promise<{ results: T[] }>; run(): Promise<{ meta: { changes: number } }> };
export type Env = { DB: { prepare(sql: string): Statement; batch(s: Statement[]): Promise<{ meta: { changes: number } }[]> }; BREVO_API_KEY?: string; MAIL_FROM?: string };
type Row = { uid: string; listing: string; title: string; org: string; deadline: string; days: string; next: string; tries: number };
type Account = { uid: string; email: string; name: string; link_key: string; confirmed: number; asked_on: string; asked: number };
type Listing = { title: string; org: string; deadline: string };

/** The site's own Pages address, so reading listings never comes back through this Worker */
const LISTINGS = "https://summerinternship2026-in.pages.dev/listing-data";
export const DAY_CHOICES = [14, 7, 3, 1, 0];
export const MAX_REMINDERS = 100;
/** Reminders handled in one run, and there are 48 runs a morning. Keeps a run inside the free plan's 50 outside calls. */
export const BATCH = 18;
const MAX_TRIES = 3, CONFIRMS_A_DAY = 4;

const DAY = 86400000, DATE = /^\d{4}-\d{2}-\d{2}$/, ID = /^[a-z0-9][a-z0-9-]{0,199}$/i;
export const indianDate = (now: number) => new Date(now + 5.5 * 3600000).toISOString().slice(0, 10);
export const addDays = (date: string, n: number) => new Date(Date.parse(date) + n * DAY).toISOString().slice(0, 10);
const between = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
/** The first reminder after today, or null. Today's emails may already have gone. */
export const nextSend = (deadline: string, days: number[], today: string) => days.map((d) => addDays(deadline, -d)).filter((d) => d > today).sort()[0] ?? null;

/** Reads each small listings file at most once. `undefined` means the listing is gone. */
function listingReader() {
  const files = new Map<number, Promise<Record<string, { t?: string; o?: string; by?: string }>>>();
  return async (id: string): Promise<Listing | undefined> => {
    const n = shardOf(id) % SHARDS;
    if (!files.has(n)) files.set(n, fetch(`${LISTINGS}/${n}.json`).then((r) => { if (!r.ok) throw new Error(`Listings didn't load (${r.status})`); return r.json(); }));
    const file = await files.get(n)!, hit = Object.hasOwn(file, id) ? file[id] : undefined;
    return hit?.t ? { title: hit.t, org: hit.o || "", deadline: String(hit.by || "").slice(0, 10) } : undefined;
  };
}

/* The daily run */
const put = (env: Env, r: Row) => env.DB.prepare("INSERT OR REPLACE INTO reminders (uid, listing, title, org, deadline, days, next, tries) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(r.uid, r.listing, r.title, r.org, r.deadline, r.days, r.next, r.tries);

export async function sendDue(env: Env, now = Date.now()) {
  const today = indianDate(now), read = listingReader(), result = { due: 0, sent: 0, failed: 0 };
  const { results } = await env.DB.prepare(
    "SELECT r.*, p.email, p.name, p.link_key FROM reminders r JOIN people p ON p.uid = r.uid WHERE r.next <= ? AND p.confirmed = 1 ORDER BY r.uid, r.deadline LIMIT ?",
  ).bind(today, BATCH).all<Row & Account>();
  const people = new Map<string, (Row & Account)[]>();
  for (const r of results) people.set(r.uid, [...(people.get(r.uid) || []), r]);
  // The last person may have more than fitted. Leave them for the next run, so they get one email and not two.
  if (results.length === BATCH && people.size > 1) people.delete(results[results.length - 1].uid);

  for (const [uid, rows] of people) {
    result.due++;
    try {
      const plan: { row: Row; due?: Due }[] = [], claims: Statement[] = [];
      for (const r of rows) {
        // Use the listing as it is today, so a moved deadline moves its reminder and a removed listing sends nothing
        const item = await read(r.listing), days = JSON.parse(r.days) as number[];
        const open = item && DATE.test(item.deadline) && item.deadline >= today ? item : null;
        const next = open && nextSend(open.deadline, days, today), left = open ? between(today, open.deadline) : -1;
        plan.push({ row: r, due: open && days.some((d) => left <= d) ? { id: r.listing, ...open, left } : undefined });
        // Move each one on before the email goes. If another run got there first, `next` no longer matches and nothing changes.
        claims.push(next
          ? env.DB.prepare("UPDATE reminders SET title = ?, org = ?, deadline = ?, next = ?, tries = 0 WHERE uid = ? AND listing = ? AND next = ?").bind(open.title, open.org, open.deadline, next, uid, r.listing, r.next)
          : env.DB.prepare("DELETE FROM reminders WHERE uid = ? AND listing = ? AND next = ?").bind(uid, r.listing, r.next));
      }
      const claimed = await env.DB.batch(claims);
      const mine = plan.filter((p, i) => p.due && claimed[i].meta.changes === 1);
      if (!mine.length) continue;
      const { email, name, link_key } = rows[0];
      try {
        await send(env, { email, name }, reminderEmail(name, mine.map((p) => p.due!).sort((a, b) => a.left - b.left), `${SITE}/api/reminders/stop?u=${uid}&k=${link_key}`));
        result.sent++;
      } catch (e) {
        result.failed++;
        console.error("Reminder not sent:", (e as Error).message);
        // Put them back for the next run. After a few tries wait for tomorrow, so one bad address can't hold up everyone else.
        await env.DB.batch(mine.map(({ row }) => put(env, row.tries + 1 < MAX_TRIES ? { ...row, tries: row.tries + 1 } : { ...row, tries: 0, next: addDays(today, 1) })));
      }
    } catch (e) {
      result.failed++;
      console.error("Reminders skipped:", (e as Error).message);
    }
  }
  if (result.due) console.log(JSON.stringify(result));
  return result;
}

/* The API the site calls */
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const newKey = () => [...crypto.getRandomValues(new Uint8Array(20))].map((b) => b.toString(16).padStart(2, "0")).join("");

/** This person's record. A changed address has to be confirmed again, and links sent to the old one stop working. */
async function account(env: Env, me: Person): Promise<Account> {
  const get = () => env.DB.prepare("SELECT * FROM people WHERE uid = ?").bind(me.uid).first<Account>();
  let a = await get();
  if (!a || a.email !== me.email) {
    await env.DB.prepare("INSERT INTO people (uid, email, link_key, confirmed) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (uid) DO UPDATE SET email = ?2, link_key = ?3, confirmed = ?4 WHERE email <> ?2").bind(me.uid, me.email, newKey(), Number(me.verified)).run();
    a = await get();
  } else if (me.verified && !a.confirmed) {
    await env.DB.prepare("UPDATE people SET confirmed = 1 WHERE uid = ?").bind(me.uid).run();
    a.confirmed = 1;
  }
  return a!;
}

async function answer(env: Env, uid: string, extra: Record<string, unknown> = {}) {
  const { results } = await env.DB.prepare("SELECT * FROM reminders WHERE uid = ? ORDER BY next").bind(uid).all<Row>();
  return json({ items: Object.fromEntries(results.map((r) => [r.listing, { title: r.title, org: r.org, deadline: r.deadline, days: JSON.parse(r.days), next: r.next }])), ...extra });
}

async function api(request: Request, env: Env, now: number): Promise<Response> {
  const origin = request.headers.get("origin");
  if (origin !== SITE) return json({ error: "Request not allowed from this site" }, 403);
  const me = await whoIs(request);
  if (!me?.email) return json({ error: "Please sign in first" }, 401);
  const text = await request.text();
  if (text.length > 20000) return json({ error: "Request is too large" }, 413);
  let body: { action?: string; ids?: unknown; days?: unknown; name?: unknown };
  try { body = JSON.parse(text) || {}; } catch { return json({ error: "Invalid request" }, 400); }

  if (body.action === "clear") {
    await env.DB.batch([env.DB.prepare("DELETE FROM reminders WHERE uid = ?").bind(me.uid), env.DB.prepare("DELETE FROM people WHERE uid = ?").bind(me.uid)]);
    return json({ items: {}, confirmed: me.verified });
  }
  const who = await account(env, me), confirmed = Boolean(who.confirmed);
  if (body.action === "list") return answer(env, me.uid, { confirmed });
  if (body.action === "confirm") {
    if (confirmed) return json({ confirmed });
    const today = indianDate(now);
    const counted = await env.DB.prepare("UPDATE people SET asked = CASE WHEN asked_on = ?1 THEN asked + 1 ELSE 1 END, asked_on = ?1 WHERE uid = ?2 AND (asked_on <> ?1 OR asked < ?3)").bind(today, me.uid, CONFIRMS_A_DAY).run();
    if (!counted.meta.changes) return json({ error: "We've sent a few already today. Check your inbox and spam folder, or try again tomorrow." }, 429);
    await send(env, { email: who.email }, confirmEmail(`${SITE}/api/reminders/confirm?u=${me.uid}&k=${who.link_key}`));
    return json({ confirmed });
  }

  const ids = Array.isArray(body.ids) ? [...new Set(body.ids.filter((v): v is string => typeof v === "string" && ID.test(v)))].slice(0, MAX_REMINDERS) : [];
  if (!ids.length) return json({ error: "Choose an internship first" }, 400);
  if (body.action === "remove") {
    await env.DB.prepare("DELETE FROM reminders WHERE uid = ? AND listing IN (SELECT value FROM json_each(?))").bind(me.uid, JSON.stringify(ids)).run();
    return answer(env, me.uid, { confirmed });
  }
  if (body.action !== "set") return json({ error: "Invalid request" }, 400);

  // Otherwise anyone could sign up with someone else's address and have emails sent to it
  if (!confirmed) return json({ error: "Confirm your email address first", code: "unverified" }, 403);
  const wanted = body.days, days = Array.isArray(wanted) ? DAY_CHOICES.filter((d) => wanted.includes(d)) : [];
  if (!days.length) return json({ error: "Choose when to be reminded" }, 400);
  const today = indianDate(now), read = listingReader(), add: Row[] = [], skipped: string[] = [];
  for (const id of ids) {
    const item = await read(id), next = item && DATE.test(item.deadline) ? nextSend(item.deadline, days, today) : null;
    if (item && next) add.push({ uid: me.uid, listing: id, ...item, days: JSON.stringify(days), next, tries: 0 });
    else skipped.push(id);
  }
  if (!add.length) return json({ error: "It closes too soon for a reminder", code: "too-late", skipped }, 409);
  const others = await env.DB.prepare("SELECT COUNT(*) AS n FROM reminders WHERE uid = ? AND listing NOT IN (SELECT value FROM json_each(?))").bind(me.uid, JSON.stringify(ids)).first<{ n: number }>();
  if (others!.n + add.length > MAX_REMINDERS) return json({ error: `You can have ${MAX_REMINDERS} reminders at once. Remove some first.`, code: "full" }, 409);
  const name = typeof body.name === "string" ? body.name.replace(/[<>"\r\n]|https?:|www\./gi, "").trim().slice(0, 60) : "";
  // One statement however many there are, because the free plan counts each one
  await env.DB.batch([
    env.DB.prepare("INSERT OR REPLACE INTO reminders (uid, listing, title, org, deadline, days, next, tries) SELECT ?1, value ->> 'listing', value ->> 'title', value ->> 'org', value ->> 'deadline', ?2, value ->> 'next', 0 FROM json_each(?3)").bind(me.uid, JSON.stringify(days), JSON.stringify(add)),
    env.DB.prepare("UPDATE people SET name = CASE WHEN ?1 = '' THEN name ELSE ?1 END WHERE uid = ?2").bind(name, me.uid),
  ]);
  return answer(env, me.uid, { confirmed, skipped });
}

/* The links in emails. Opening one only asks, because mail apps open links by themselves. */
const page = (title: string, body: string, status = 200) => new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#eef3f8;color:#172b45;font:18px/1.5 system-ui,sans-serif}main{max-width:26rem;padding:32px}h1{font-size:1.8rem;line-height:1.15;margin:0 0 12px}button{font:inherit;font-weight:600;border:0;border-radius:26px;padding:12px 24px;background:#caf240;color:#172b45;cursor:pointer}a{color:#1d4f8f}</style></head><body><main><h1>${title}</h1>${body}</main></body></html>`, {
  status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'" },
});
async function link(request: Request, env: Env, url: URL, kind: "stop" | "confirm"): Promise<Response> {
  const uid = url.searchParams.get("u") || "", key = url.searchParams.get("k") || "";
  if (!/^[A-Za-z0-9]{1,128}$/.test(uid) || !/^[0-9a-f]{40}$/.test(key)) return page("This link isn't complete", "<p>Open it again from the email.</p>", 400);
  const form = (text: string) => `<form method="post" action="?u=${uid}&amp;k=${key}"><button>${text}</button></form>`;
  if (request.method === "GET") return kind === "stop"
    ? page("Stop all reminders?", `<p>You won't get any more deadline emails. Your saved internships stay as they are.</p>${form("Stop all reminders")}`)
    : page("Confirm your email", `<p>Then we can remind you before internships close.</p>${form("Confirm my email")}`);
  if (kind === "stop") {
    await env.DB.prepare("DELETE FROM reminders WHERE uid = ?1 AND EXISTS (SELECT 1 FROM people WHERE uid = ?1 AND link_key = ?2)").bind(uid, key).run();
    // The same answer either way, so the page never says whether someone has reminders
    return page("Reminders stopped", `<p>You can set new ones at any time on <a href="${SITE}">summerinternship2026.in</a>.</p>`);
  }
  const done = await env.DB.prepare("UPDATE people SET confirmed = 1 WHERE uid = ? AND link_key = ?").bind(uid, key).run();
  return done.meta.changes ? page("Email confirmed", `<p>Go back to the page you had open, or <a href="${SITE}/account">see your account</a>.</p>`) : page("This link has expired", `<p>Ask for a new one on <a href="${SITE}/account">your account page</a>.</p>`, 410);
}

export async function handle(request: Request, env: Env, now = Date.now()): Promise<Response> {
  const url = new URL(request.url), { method } = request;
  try {
    if (url.pathname === "/api/reminders" && method === "POST") return await api(request, env, now);
    const kind = /^\/api\/reminders\/(stop|confirm)$/.exec(url.pathname)?.[1] as "stop" | "confirm" | undefined;
    if (kind && (method === "GET" || method === "POST")) return await link(request, env, url, kind);
    return json({ error: "Not found" }, 404);
  } catch (e) {
    console.error("Request failed:", (e as Error).message);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
}

const worker = {
  fetch: (request: Request, env: Env) => handle(request, env),
  scheduled: async (_event: unknown, env: Env) => { await sendDue(env); },
};
export default worker;
