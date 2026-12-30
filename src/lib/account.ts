"use client";

/** The signed-in person, their synced list and their email reminders. The account is shared with InternshipsHub. */
import { useSyncExternalStore } from "react";
import type { User } from "firebase/auth";
import { codeOf, fromShelf, merge, readCloud, same, toShelf, type Cloud } from "./merge";
import { forgetShelf, readShelf, setProfile, subscribeShelf, toast, writeShelf } from "./shelf";
import { track } from "./track";

export type Reminder = { title: string; org: string; deadline: string; days: number[]; next: string };
export type Account = {
  /** "unknown" until this browser has been checked */
  state: "unknown" | "out" | "in";
  user: { uid: string; email: string; name: string; verified: boolean } | null;
  /** "later": today's limit is used up, so changes stay on this device until tomorrow */
  sync: "busy" | "done" | "failed" | "later";
  reminders: Record<string, Reminder> | null;
  /** Gets the weekly email of new matches */
  alerts: boolean;
};
const START: Account = { state: "unknown", user: null, sync: "busy", reminders: null, alerts: false };
const KNOWN = "wi_signed_in";
const API = process.env.NEXT_PUBLIC_ACCOUNT_TEST ? "http://127.0.0.1:8787" : "";
export const DEFAULT_DAYS = [7, 1];

let account = START;
const subs = new Set<() => void>();
const set = (next: Partial<Account>) => { account = { ...account, ...next }; subs.forEach((s) => s()); };
const subscribe = (l: () => void) => (subs.add(l), () => void subs.delete(l));
export const useAccount = () => useSyncExternalStore(subscribe, () => account, () => START);

/* Starting up */
const load = () => import("./firebase-account");
let me: User | null = null;
let started: Promise<void> | null = null;
let signedInBefore = false;
const known = (on?: boolean) => {
  try {
    if (on === undefined) return localStorage.getItem(KNOWN) === "1";
    if (on) localStorage.setItem(KNOWN, "1"); else localStorage.removeItem(KNOWN);
  } catch { /* storage blocked */ }
  return false;
};

/** Loads sign-in. Resolves once we know whether someone is signed in. */
export function startAccount(): Promise<void> {
  return (started ||= load().then(({ auth, onIdTokenChanged }) => new Promise<void>((ready) => {
    onIdTokenChanged(auth, (user) => {
      const changed = user?.uid !== me?.uid || !signedInBefore;
      signedInBefore = true;
      me = user;
      known(Boolean(user));
      if (!user) { set({ state: "out", user: null, reminders: null, alerts: false }); return ready(); }
      set({ state: "in", user: { uid: user.uid, email: user.email || "", name: user.displayName || "", verified: user.emailVerified || (account.user?.uid === user.uid && account.user.verified) } });
      ready();
      if (changed) begin(user.uid);
    });
  })).catch((e) => { started = null; set({ state: "out" }); throw e; }));
}
/** On page load: only people who signed in here before pay for the sign-in code. */
export function wakeAccount() {
  if (known()) return void startAccount().catch(() => {});
  if (account.state === "unknown") set({ state: "out" });
}

/* Keeping the list in step */
/** Changes made close together go up as one write */
const WAIT = 15000;
/** Moving between pages within this time doesn't read the account again */
const FRESH = 120000, PULLED = "wi_pulled";
const pending = () => codeOf(fromShelf(readShelf())) !== readShelf().synced;
const lastPull = () => { try { return Number(localStorage.getItem(PULLED)) || 0; } catch { return 0; } };
let timer: ReturnType<typeof setTimeout> | undefined;
let running: Promise<void> | null = null, again = false, quiet = false, watching = false;
let before: { saved: Set<string>; done: Set<string> } | null = null;
const snapshot = () => { const s = readShelf(); return { saved: new Set(s.savedIds), done: new Set(Object.entries(s.appliedMap).filter(([, v]) => v !== "Saved").map(([k]) => k)) }; };

function begin(uid: string) {
  const owner = readShelf().owner;
  // Someone else's list was left here, for example when their sign-in ran out. It is safe in their account.
  if (owner && owner !== uid) forgetShelf();
  before = null;
  if (owner === uid && !pending() && Date.now() - lastPull() < FRESH) { before = snapshot(); set({ sync: "done" }); }
  else sync().then(() => { before = snapshot(); }).catch(() => {});
  loadReminders();
  if (watching) return;
  watching = true;
  subscribeShelf(() => {
    if (quiet || !me) return;
    autoRemind();
    if (!pending()) return; // They only looked at a page
    if (account.sync === "done") set({ sync: "busy" });
    clearTimeout(timer);
    timer = setTimeout(() => sync().catch(() => {}), WAIT);
  });
  document.addEventListener("visibilitychange", () => {
    if (!me) return;
    if (document.visibilityState === "hidden") { if (timer) { clearTimeout(timer); timer = undefined; sync().catch(() => {}); } }
    else if (Date.now() - lastPull() > FRESH) sync().catch(() => {});
  });
  addEventListener("online", () => { if (me) sync().catch(() => {}); });
}

/** Changes that came from the account must not be sent back to it */
function quietly(run: () => void) { quiet = true; try { run(); } finally { quiet = false; } }

export function sync(): Promise<void> {
  if (running) { again = true; return running; }
  const uid = me?.uid;
  if (!uid) return Promise.resolve();
  clearTimeout(timer); timer = undefined;
  if (account.sync !== "busy") set({ sync: "busy" });
  running = (async () => {
    try {
      do {
        again = false;
        const { merged, held } = await exchange(uid);
        if (me?.uid !== uid) return;
        // Something may have been saved while we waited, so merge once more with what is here now
        const now = merge(fromShelf(readShelf()), merged);
        if (!same(now, fromShelf(readShelf())) || readShelf().owner !== uid) quietly(() => writeShelf((s) => ({ ...toShelf(now, s), owner: uid })));
        if (held) { before = snapshot(); return set({ sync: "later" }); }
        const code = codeOf(merged);
        if (readShelf().synced !== code) quietly(() => writeShelf((s) => ({ ...s, synced: code })));
        if (codeOf(now) !== code) again = true;
        before = snapshot();
      } while (again);
      try { localStorage.setItem(PULLED, String(Date.now())); } catch { /* storage blocked */ }
      set({ sync: "done" });
    } catch (e) {
      console.warn("Your list didn't sync:", e);
      set({ sync: "failed" });
      throw e;
    } finally { running = null; }
  })();
  return running;
}

/** Reads the account's copy, merges this browser's into it and writes the result back, all as one step. */
async function exchange(uid: string): Promise<{ merged: Cloud; held?: boolean }> {
  const { db, doc, runTransaction } = await load();
  const ref = doc(db, "users", uid);
  let allowed: boolean | undefined;
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const theirs = readCloud(snap.data()?.winter), wiped = Number(snap.data()?.winter?.wiped) || 0;
    // The data was deleted from another device, so this copy goes too instead of putting it all back
    if (wiped > (readShelf().wiped || 0)) quietly(() => (readShelf().owner === uid ? writeShelf(() => ({ ...toShelf(theirs, readShelf()), owner: uid, wiped })) : writeShelf((s) => ({ ...s, wiped }))));
    const merged = merge(fromShelf(readShelf()), theirs);
    const record = snap.exists() ? {} : newRecord();
    // An empty list on an account that has none yet needs no write
    if (snap.exists() && codeOf(merged) === codeOf(theirs)) return { merged };
    // Asked once, even if the transaction has to start again
    allowed ??= (await call<{ ok: boolean }>("/api/reminders", { action: "write" })).ok;
    if (!allowed) return { merged, held: true };
    const data = { ...record, winter: { ...merged, wiped } };
    tx.set(ref, data, { mergeFields: Object.keys(data) });
    return { merged };
  });
}

/** The same first record InternshipsHub makes, because both sites use it. */
function newRecord() {
  const name = me?.displayName || readShelf().profile?.name || "";
  const made = Date.parse(me?.metadata.creationTime || "") || Date.now();
  return {
    displayName: name || "New member", email: me?.email || "", photoURL: me?.photoURL || "", signupMethod: me?.providerData[0]?.providerId || "password",
    bio: "", college: "", branch: "", reputation: 0, postCount: 0, commentCount: 0, isBanned: false, createdAt: new Date(made),
    ...(Date.now() - made < 600000 ? { consent: { terms: true, privacy: true, at: new Date() } } : {}),
    ...(name ? { profile: { fullName: name } } : {}),
  };
}

/* Signing in and out */
const SAY: Record<string, string> = {
  "auth/invalid-credential": "That email and password don't match. Check both, or reset your password.",
  "auth/wrong-password": "That email and password don't match. Check both, or reset your password.",
  "auth/user-not-found": "That email and password don't match. Check both, or reset your password.",
  "auth/email-already-in-use": "This email already has an account, here or on InternshipsHub. Sign in with it instead.",
  "auth/invalid-email": "Enter a full email address, such as name@example.com.",
  "auth/weak-password": "Use at least 8 characters for your password.",
  "auth/password-does-not-meet-requirements": "Use a longer password with letters and numbers.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes, or reset your password.",
  "auth/network-request-failed": "No connection. Check your internet and try again.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups for this site and try again.",
  "auth/unauthorized-domain": "Google sign-in isn't available here yet. Use your email and a password instead.",
  "auth/operation-not-allowed": "Google sign-in isn't available here yet. Use your email and a password instead.",
  "auth/account-exists-with-different-credential": "This email already has a password. Sign in with that instead.",
};
/** Returns null when the person simply closed the window. */
export function explain(e: unknown): string | null {
  const code = (e as { code?: string })?.code || "";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return null;
  return SAY[code] || (e as { say?: string })?.say || "That didn't work. Try again in a minute.";
}

export async function signInEmail(email: string, password: string) {
  await startAccount();
  const f = await load();
  await f.signInWithEmailAndPassword(f.auth, email, password);
  track("login", { method: "password" });
}
export async function signUpEmail(email: string, password: string, name: string) {
  await startAccount();
  const f = await load();
  setProfile({ name });
  const { user } = await f.createUserWithEmailAndPassword(f.auth, email, password);
  await f.updateProfile(user, { displayName: name }).catch(() => {});
  if (account.user) set({ user: { ...account.user, name } });
  track("sign_up", { method: "password" });
  await sendConfirmation().catch(() => {});
}
/** Safari only allows a pop-up straight after a tap, so call startAccount() before this is needed. */
export async function signInGoogle() {
  const f = await load();
  await f.signInWithPopup(f.auth, new f.GoogleAuthProvider());
  if (me?.displayName && !readShelf().profile?.name) setProfile({ name: me.displayName });
  track("login", { method: "google" });
}
export async function signOutHere(evenIfUnsynced = false) {
  if (!evenIfUnsynced && pending()) { await sync(); if (account.sync === "later") throw new Error("held"); }
  const f = await load();
  await f.signOut(f.auth);
  forgetShelf();
}
/** Asks again whether the address has been confirmed. */
export async function checkConfirmed(): Promise<boolean> {
  await remind({ action: "list" });
  return Boolean(account.user?.verified);
}

/* The reminder service, in /reminders */
async function call<T>(path: string, body: unknown): Promise<T> {
  const token = me ? await (await load()).getIdToken(me) : "";
  let res: Response;
  try {
    res = await fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
  } catch { throw Object.assign(new Error("offline"), { code: "offline", say: "We couldn't reach the server. Check your internet and try again." }); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || String(res.status)), { status: res.status, code: data.code, say: res.status < 500 ? data.error : undefined });
  return data as T;
}
export const sendConfirmation = () => remind({ action: "confirm" });
/** Passwords are Firebase's, so it sends this one. It says the same whether or not the address has an account. */
export async function sendReset(email: string) {
  const f = await load();
  await f.sendPasswordResetEmail(f.auth, email).catch((e) => { if (e.code !== "auth/user-not-found") throw e; });
}

/* Reminders */
type Reply = { items?: Record<string, Reminder>; confirmed?: boolean; alerts?: boolean; skipped?: string[] };
const remind = async (body: Record<string, unknown>) => {
  const uid = me?.uid;
  const r = await call<Reply>("/api/reminders", body);
  if (uid && me?.uid === uid && account.user) set({ ...(r.items ? { reminders: r.items } : {}), ...(r.alerts === undefined ? {} : { alerts: r.alerts }), user: { ...account.user, verified: account.user.verified || Boolean(r.confirmed) } });
  return r;
};
export const loadReminders = () => remind({ action: "list" }).catch(() => {});
export const setReminder = (ids: string[], days: number[]) => remind({ action: "set", ids, days, name: readShelf().profile?.name || me?.displayName || "" });
/** The weekly email. Send it again when the field or city changes. */
export const setAlerts = (on: boolean) => { const p = readShelf().profile; return remind({ action: "alerts", on, field: p?.field || "", city: p?.city || "" }); };
export const removeReminder = (ids: string[]) => remind({ action: "remove", ids });

/** Saving sets a reminder for people who asked for that. Applying, or taking a listing off the list, ends it. */
function autoRemind() {
  const was = before, now = snapshot();
  before = now;
  if (!was || !account.user?.verified) return;
  const auto = readShelf().profile?.auto;
  const added = auto ? [...now.saved].filter((id) => !was.saved.has(id) && !now.done.has(id)) : [];
  const ended = [...Object.keys(account.reminders || {})].filter((id) => (now.done.has(id) && !was.done.has(id)) || (auto && was.saved.has(id) && !now.saved.has(id)));
  if (added.length) setReminder(added, DEFAULT_DAYS).then((r) => { if (added.some((id) => r.items?.[id])) toast("Saved. We'll email you before it closes."); }).catch(() => {});
  if (ended.length) removeReminder(ended).catch(() => toast("We couldn't stop that reminder. You can remove it on your account page."));
}

/** Takes this site's data out of the account. The InternshipsHub account itself stays. */
export async function deleteMyData() {
  const uid = me?.uid;
  if (!uid) return;
  await remind({ action: "clear" });
  const { db, doc, runTransaction } = await load();
  const ref = doc(db, "users", uid);
  clearTimeout(timer);
  await running?.catch(() => {});
  await runTransaction(db, async (tx) => { if ((await tx.get(ref)).exists()) tx.set(ref, { winter: { items: {}, recent: [], profile: {}, wiped: Date.now() } }, { mergeFields: ["winter"] }); });
  const f = await load();
  await f.signOut(f.auth);
  forgetShelf();
}

/* The window that asks people to sign in, or when to remind them */
export type Sheet = { kind: "sign-in"; why?: string; then?: () => void } | { kind: "remind"; id: string; title: string; deadline: string } | null;
let sheet: Sheet = null;
export const openSheet = (s: Sheet) => { sheet = s; subs.forEach((l) => l()); };
export const useSheet = () => useSyncExternalStore(subscribe, () => sheet, () => null);
