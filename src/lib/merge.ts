/**
 * How two copies of someone's list become one, so a phone and a laptop never overwrite each other.
 * Every listing carries the time it last changed, and the later change wins. Removing is a change too.
 */
import type { Shelf, Status } from "./shelf";

/** t: when it changed. s: progress, when there is any. n: note. a: when they applied. x: removed. */
export type Item = { t: number; s?: Status; n?: string; a?: number; x?: true };
export type Profile = { name?: string; college?: string; level?: string; field?: string; city?: string; auto?: boolean; t?: number };
export type Cloud = { items: Record<string, Item>; recent: string[]; profile: Profile };

const KEEP_REMOVED = 300;

export function fromShelf(s: Shelf): Cloud {
  const items: Record<string, Item> = {};
  // Lists saved before accounts existed have no times. 1 makes them older than any real change.
  for (const id of new Set([...s.savedIds, ...Object.keys(s.appliedMap)])) items[id] = { t: s.stamps?.[id] || 1, ...(s.appliedMap[id] ? { s: s.appliedMap[id] } : {}), ...(s.notes?.[id] ? { n: s.notes[id] } : {}), ...(s.appliedAt?.[id] ? { a: s.appliedAt[id] } : {}) };
  for (const [id, t] of Object.entries(s.stamps || {})) if (!items[id]) items[id] = { t, x: true };
  return { items, recent: s.recentlyViewedIds, profile: s.profile || {} };
}

export function toShelf(c: Cloud, base: Shelf): Shelf {
  const live = Object.entries(c.items).filter(([, i]) => !i.x);
  const place = new Map(base.savedIds.map((id, i) => [id, i]));
  live.sort(([a, x], [b, y]) => y.t - x.t || (place.get(a) ?? 1e9) - (place.get(b) ?? 1e9) || a.localeCompare(b));
  return {
    ...base,
    savedIds: live.map(([id]) => id),
    appliedMap: Object.fromEntries(live.filter(([, i]) => i.s).map(([id, i]) => [id, i.s!])),
    notes: Object.fromEntries(live.filter(([, i]) => i.n).map(([id, i]) => [id, i.n!])),
    appliedAt: Object.fromEntries(live.filter(([, i]) => i.a).map(([id, i]) => [id, i.a!])),
    stamps: Object.fromEntries(Object.entries(c.items).map(([id, i]) => [id, i.t])),
    recentlyViewedIds: c.recent,
    profile: c.profile,
  };
}

/** Ties happen only between lists from before accounts. Keeping beats removing, and progress beats none. */
const ORDER = ["Saved", "Applied", "Interviewing", "Rejected", "Offer"];
const rank = (i: Item) => (i.x ? 0 : 1 + (i.s ? ORDER.indexOf(i.s) + 1 : 0));
const detail = (i: Item) => `${i.n || ""}\n${i.a || 0}`;
const later = (a: Item, b: Item) => (a.t !== b.t ? (a.t > b.t ? a : b) : rank(a) !== rank(b) ? (rank(a) > rank(b) ? a : b) : detail(a) >= detail(b) ? a : b);

export function merge(a: Cloud, b: Cloud): Cloud {
  const items: Record<string, Item> = { ...b.items };
  for (const [id, item] of Object.entries(a.items)) items[id] = Object.hasOwn(items, id) ? later(item, items[id]) : item;
  const removed = Object.entries(items).filter(([, i]) => i.x).sort((x, y) => y[1].t - x[1].t || x[0].localeCompare(y[0])).slice(KEEP_REMOVED);
  for (const [id] of removed) delete items[id];
  return {
    items,
    recent: [...new Set([...a.recent, ...b.recent])].slice(0, 12),
    profile: (a.profile.t || 0) >= (b.profile.t || 0) ? a.profile : b.profile,
  };
}

/** Anything can be in the database, so read it as if a stranger wrote it. */
export function readCloud(v: unknown): Cloud {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const items: Record<string, Item> = {};
  for (const [id, raw] of Object.entries((o.items && typeof o.items === "object" ? o.items : {}) as Record<string, Partial<Item>>)) {
    if (!raw || typeof raw.t !== "number") continue;
    items[id] = raw.x ? { t: raw.t, x: true } : { t: raw.t, ...(ORDER.includes(raw.s as string) ? { s: raw.s } : {}), ...(typeof raw.n === "string" && raw.n ? { n: raw.n.slice(0, 500) } : {}), ...(typeof raw.a === "number" ? { a: raw.a } : {}) };
  }
  const p = (o.profile && typeof o.profile === "object" ? o.profile : {}) as Record<string, unknown>;
  const text = (k: string) => (typeof p[k] === "string" && p[k] ? { [k]: (p[k] as string).slice(0, 120) } : {});
  return {
    items,
    recent: Array.isArray(o.recent) ? o.recent.filter((x): x is string => typeof x === "string").slice(0, 12) : [],
    profile: { ...text("name"), ...text("college"), ...text("level"), ...text("field"), ...text("city"), ...(p.auto === true ? { auto: true } : {}), ...(typeof p.t === "number" ? { t: p.t } : {}) },
  };
}

const sorted = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, sorted(x)])) : v;
export const same = (a: Cloud, b: Cloud) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
/** A short code for what's worth a database write. Pages someone only looked at travel along with the next real change. */
export function codeOf({ items, profile }: Cloud): string {
  const text = JSON.stringify(sorted({ items, profile }));
  let a = 5381, b = 52711;
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = (Math.imul(a, 33) ^ c) >>> 0; b = (Math.imul(b, 31) + c) >>> 0; }
  return a.toString(36) + b.toString(36);
}
