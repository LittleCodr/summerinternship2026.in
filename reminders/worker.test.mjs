import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { shardOf } from "../src/lib/shard.mjs";
import { fakeDb, signer } from "./fake.mjs";
import { addDays, BATCH, handle, indianDate, MAX_REMINDERS, nextSend, sendDue, sendMatches, WEEKLY_MAIL_A_DAY, WRITES_A_DAY, WRITES_EACH } from "./worker.ts";

const { jwk, token } = await signer();
const SITE = "https://summerinternship2026.in", at = (d) => Date.parse(`${d}T03:00:00Z`), NOW = at("2027-01-08");
let env, mail, listings, brevoDown, match;
const reply = (b, status = 200) => new Response(JSON.stringify(b), { status });
globalThis.fetch = async (input, init) => {
  const url = new URL(String(input));
  if (url.host === "www.googleapis.com") return reply({ keys: [jwk] });
  if (url.host === "api.brevo.com") { if (brevoDown) return reply({ message: "down" }, 500); assert.equal(init.headers["api-key"], "test"); mail.push(JSON.parse(init.body)); return reply({}, 201); }
  assert.equal(url.host, "summerinternship2026-in.pages.dev");
  if (url.pathname === "/match.json") return reply(match);
  const n = Number(/(\d+)\.json/.exec(url.pathname)[1]);
  return reply(Object.fromEntries(Object.entries(listings).filter(([id]) => shardOf(id) === n)));
};
beforeEach(() => {
  match = [{ id: "old", t: "Old one", o: "O", d: "Law", c: "pune", r: 0, by: "Rolling" }]; env = { DB: fakeDb(), BREVO_API_KEY: "test" }; mail = []; brevoDown = false;
  listings = { isro: { t: "ISRO <Winter>", o: "ISRO", by: "2027-01-15" }, drdo: { t: "DRDO lab", o: "DRDO", by: "2027-01-09" }, open: { t: "Open", o: "X", by: "Rolling" } };
});
const ask = async (body, claims, { origin = SITE, auth, now = NOW } = {}) => {
  const res = await handle(new Request(`${SITE}/api/reminders`, { method: "POST", headers: { origin, authorization: auth ?? `Bearer ${await token(claims)}` }, body: JSON.stringify(body) }), env, now);
  return { status: res.status, ...(await res.json()) };
};
const visit = async (link, method = "GET") => { const r = await handle(new Request(link, { method }), env); return { status: r.status, text: await r.text() }; };
const linkIn = (m, kind) => new RegExp(`https://summerinternship2026.in/api/reminders/${kind}[^"]+`).exec(m.htmlContent)[0].replaceAll("&#38;", "&");
const rows = () => env.DB.raw.prepare("SELECT * FROM reminders").all();
const set = (ids, days, claims) => ask({ action: "set", ids, days, name: "Asha" }, claims);

test("dates follow the Indian day", () => {
  assert.equal(indianDate(Date.parse("2027-01-08T18:29:00Z")), "2027-01-08");
  assert.equal(indianDate(Date.parse("2027-01-08T18:31:00Z")), "2027-01-09");
  assert.equal(addDays("2027-03-01", -1), "2027-02-28");
  assert.equal(nextSend("2027-01-15", [7, 1], "2027-01-08"), "2027-01-14");
  assert.equal(nextSend("2027-01-15", [7], "2027-01-08"), null);
});
test("goes out once on each chosen day, then it's gone", async () => {
  assert.equal((await set(["isro"], [3, 0])).items.isro.next, "2027-01-12");
  await sendDue(env, at("2027-01-11"));
  assert.equal(mail.length, 0);
  await sendDue(env, at("2027-01-12")); await sendDue(env, at("2027-01-12"));
  assert.equal(mail.length, 1);
  assert.deepEqual(mail[0].to, [{ email: "student@example.com", name: "Asha" }]);
  assert.equal(mail[0].sender.email, "support@internshipshub.in");
  assert.match(mail[0].subject, /closes in 3 days/);
  assert.ok(!mail[0].htmlContent.includes("<Winter>"));
  await sendDue(env, at("2027-01-15"));
  assert.match(mail[1].subject, /closes today/);
  assert.equal(rows().length, 0);
});
test("several due together arrive as one email", async () => {
  listings.drdo.by = "2027-01-15";
  await set(["isro", "drdo"], [1]);
  await sendDue(env, at("2027-01-14"));
  assert.equal(mail.length, 1);
  assert.match(mail[0].subject, /^2 internships/);
});
test("a moved deadline moves its reminder, and a removed listing sends nothing", async () => {
  await set(["isro"], [3]);
  listings.isro.by = "2027-02-15";
  await sendDue(env, at("2027-01-12"));
  assert.equal(mail.length, 0);
  assert.equal((await ask({ action: "list" })).items.isro.next, "2027-02-12");
  delete listings.isro;
  await sendDue(env, at("2027-02-12"));
  assert.equal(mail.length + rows().length, 0);
});
test("a failed send is tried again, and two runs at once send one email", async () => {
  await set(["isro"], [3]);
  brevoDown = true;
  assert.equal((await sendDue(env, at("2027-01-12"))).failed, 1);
  brevoDown = false;
  await Promise.all([sendDue(env, at("2027-01-12")), sendDue(env, at("2027-01-12"))]);
  assert.equal(mail.length, 1);
});
test("after three failures it waits a day, so the queue moves on", async () => {
  await set(["isro"], [3]);
  brevoDown = true;
  for (let i = 0; i < 3; i++) await sendDue(env, at("2027-01-12"));
  assert.equal((await sendDue(env, at("2027-01-12"))).due, 0);
  brevoDown = false;
  await sendDue(env, at("2027-01-13"));
  assert.match(mail[0].subject, /closes in 2 days/);
});
test("a busy morning is spread over runs without splitting anyone's email", async () => {
  listings.drdo.by = "2027-01-15";
  for (let i = 0; i < BATCH; i++) await set(["isro", "drdo"], [3], { sub: `u${String(i).padStart(2, "0")}`, email: `s${i}@example.com` });
  for (let i = 0; i < 4; i++) await sendDue(env, at("2027-01-12"));
  assert.equal(mail.length, BATCH);
  assert.equal(new Set(mail.map((m) => m.to[0].email)).size, BATCH);
  assert.ok(mail.every((m) => /^2 internships/.test(m.subject)));
});
test("nothing is sent to an address until its owner confirms it", async () => {
  const claims = { email_verified: false };
  assert.equal((await set(["isro"], [3], claims)).code, "unverified");
  assert.equal((await ask({ action: "confirm" }, claims)).status, 200);
  const link = linkIn(mail[0], "confirm");
  assert.match((await visit(link)).text, /<button>/);
  assert.equal((await ask({ action: "list" }, claims)).confirmed, false); // only opening it doesn't count
  assert.equal((await visit(link.replace(/k=.{40}/, `k=${"0".repeat(40)}`), "POST")).status, 410);
  assert.equal((await visit(link, "POST")).status, 200);
  assert.equal((await set(["isro"], [3], claims)).status, 200);
  // A new address starts again
  assert.equal((await ask({ action: "list" }, { ...claims, email: "other@example.com" })).confirmed, false);
  await sendDue(env, at("2027-01-12"));
  assert.equal(mail.length, 1);
});
test("confirmation emails are limited each day", async () => {
  const claims = { email_verified: false }, got = [];
  for (let i = 0; i < 6; i++) got.push((await ask({ action: "confirm" }, claims)).status);
  assert.deepEqual(got, [200, 200, 200, 200, 429, 429]);
  assert.equal((await ask({ action: "confirm" }, claims, { now: at("2027-01-09") })).status, 200);
});
test("the address and details never come from the request", async () => {
  await ask({ action: "set", ids: ["isro"], days: [3], email: "victim@example.com", title: "Win a prize", name: "Go to https://evil.example <b>" });
  await sendDue(env, at("2027-01-12"));
  assert.equal(mail[0].to[0].email, "student@example.com");
  assert.ok(!/prize|https:\/\/evil|<b>/.test(mail[0].htmlContent + mail[0].subject));
});
test("forged, expired and foreign requests are refused", async () => {
  const good = await token(), [h, , s] = good.split("."), body = Buffer.from(JSON.stringify({ sub: "u2", aud: "internshipshub-in" })).toString("base64url");
  const none = `${Buffer.from('{"alg":"none","kid":"k1"}').toString("base64url")}.${good.split(".")[1]}.x`;
  for (const auth of ["", "Bearer x", "Bearer a.b.c", `Bearer ${h}.${body}.${s}`, `Bearer ${none}`, `Bearer ${await token({ exp: 1 })}`, `Bearer ${await token({ aud: "other" })}`]) assert.equal((await ask({ action: "list" }, {}, { auth })).status, 401, auth.slice(0, 20));
  assert.equal((await ask({ action: "list" }, {}, { origin: "https://summerinternship2026.in.evil.com" })).status, 403);
});
test("people only see and change their own", async () => {
  await set(["isro"], [3]);
  const other = { sub: "u2", email: "b@example.com" };
  assert.deepEqual((await ask({ action: "list" }, other)).items, {});
  await ask({ action: "remove", ids: ["isro"] }, other); await ask({ action: "clear" }, other);
  assert.equal(rows().length, 1);
  assert.deepEqual((await ask({ action: "remove", ids: ["isro"] })).items, {});
});
test("says why when one can't be set", async () => {
  assert.equal((await set(["drdo"], [1])).code, "too-late");
  assert.equal((await set(["open", "missing", "constructor"], [1])).status, 409);
  assert.equal((await set(["isro"], [99])).status, 400);
  assert.equal((await set(["../x"], [1])).status, 400);
  const ids = Array.from({ length: MAX_REMINDERS }, (_, i) => `n${i}`);
  for (const id of ids) listings[id] = { t: id, o: "", by: "2027-01-15" };
  assert.equal(Object.keys((await set(ids, [3])).items).length, MAX_REMINDERS);
  assert.equal((await set(["isro"], [3])).code, "full");
  assert.equal((await set(["n1"], [1])).items.n1.next, "2027-01-14");
});
test("the stop link asks first, needs its key, and works from mail apps", async () => {
  await set(["isro"], [3, 1]);
  await sendDue(env, at("2027-01-12"));
  const link = linkIn(mail[0], "stop");
  assert.equal(mail[0].headers["List-Unsubscribe"], `<${link}>`);
  await visit(link); await visit(link.replace(/k=.{40}/, `k=${"0".repeat(40)}`), "POST");
  assert.equal(rows().length, 1);
  assert.equal((await visit(link, "POST")).status, 200);
  assert.equal(rows().length, 0);
  assert.equal((await visit(`${SITE}/api/reminders/stop?u=u1&k=x`)).status, 400);
});
test("the write limit holds for everyone together and for each person", async () => {
  const write = (claims, now) => ask({ action: "write" }, claims, { now }).then((r) => r.ok);
  for (let i = 0; i < WRITES_EACH; i++) assert.equal(await write(), true);
  assert.equal(await write(), false);
  assert.equal(await write({ sub: "u2" }), true);
  env.DB.raw.prepare("UPDATE usage SET n = ? WHERE what = 'writes'").run(WRITES_A_DAY - 3);
  const got = await Promise.all(["a", "b", "c", "d", "e"].map((sub) => write({ sub })));
  assert.equal(got.filter(Boolean).length, 3);
  assert.equal(await write({ sub: "f" }, NOW + 864e5), true);
});
test("the weekly email holds only new matches, once, and stops from its own link", async () => {
  const add = (id, d, c, more) => match.push({ id, t: `Role ${id}`, o: "Org", d, c, r: 0, by: "2027-03-01", ...more });
  assert.equal((await ask({ action: "alerts", on: true })).status, 400);
  await sendMatches(env, at("2027-01-07")); // the first run: everything counts as old
  assert.equal((await ask({ action: "alerts", on: true, field: "Law", city: "pune" })).alerts, true);
  await sendMatches(env, at("2027-01-08"));
  add("near", "Law", "pune"); add("remote", "Law", "delhi", { r: 1 }); add("far", "Law", "delhi"); add("other", "Data", "pune"); add("shut", "Law", "pune", { by: "2027-01-10" });
  await sendMatches(env, at("2027-01-09"));
  assert.equal(mail.length, 0);
  await sendMatches(env, at("2027-01-15")); await sendMatches(env, at("2027-01-15"));
  assert.equal(mail.length, 1);
  assert.equal(mail[0].subject, "2 new internships for you");
  assert.ok(/Role near[^]*Role remote/.test(mail[0].htmlContent) && !/Role (far|other|shut)|Old one/.test(mail[0].htmlContent));
  await sendMatches(env, at("2027-01-22"));
  assert.equal(mail.length, 1); // nothing new, so no email
  add("later", "Law", "pune");
  await sendMatches(env, at("2027-01-29"));
  assert.equal(mail[1].subject, "New for you: Role later");
  await set(["isro"], [1]);
  assert.match((await visit(linkIn(mail[1], "stop"))).text, /weekly/);
  await visit(linkIn(mail[1], "stop"), "POST");
  assert.equal((await ask({ action: "list" })).alerts, false);
  assert.equal(rows().length, 1); // reminders stay
});
test("weekly emails leave room for reminders, and a failed one is tried the next day", async () => {
  await sendMatches(env, at("2027-01-07"));
  await ask({ action: "alerts", on: true, city: "pune" });
  match.push({ id: "n1", t: "New one", o: "O", d: "Law", c: "pune", r: 0, by: "Rolling" });
  env.DB.raw.prepare("INSERT INTO usage VALUES ('2027-01-15', 'weekly', ?)").run(WEEKLY_MAIL_A_DAY);
  await sendMatches(env, at("2027-01-15"));
  assert.equal(mail.length, 0);
  brevoDown = true;
  assert.equal((await sendMatches(env, at("2027-01-16"))).failed, 1);
  brevoDown = false;
  await sendMatches(env, at("2027-01-17"));
  assert.equal(mail.length, 1);
});
