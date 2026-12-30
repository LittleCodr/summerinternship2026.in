"use client";

/** Saved listings, statuses and history. Kept in this browser, and copied to the account by lib/account when someone is signed in. */
import { useSyncExternalStore } from "react";
import type { Profile } from "./merge";
import { track } from "./track";

/** "Saved" is only in lists from older versions */
export type Status = "Saved" | "Applied" | "Interviewing" | "Offer" | "Rejected";
export const STAGES: { key: "" | Status; label: string }[] = [{ key: "", label: "To do" }, { key: "Applied", label: "Applied" }, { key: "Interviewing", label: "Interview" }, { key: "Offer", label: "Offer" }, { key: "Rejected", label: "Not selected" }];
export type Shelf = {
  savedIds: string[]; recentlyViewedIds: string[]; appliedMap: Record<string, Status>;
  /** When each listing was last saved, changed or removed */
  stamps?: Record<string, number>;
  profile?: Profile;
  notes?: Record<string, string>;
  /** When each was first marked as applied */
  appliedAt?: Record<string, number>;
  /** What the account held after the last sync, as a short code, so an unchanged list is never sent */
  synced?: string;
  /** The account this copy belongs to */
  owner?: string;
  /** The last time this account's data was deleted that this copy knows about */
  wiped?: number;
};

const KEY = "wi2026_user_state_v1";
const EMPTY: Shelf = { savedIds: [], recentlyViewedIds: [], appliedMap: {} };
const listeners = new Set<() => void>();
let raw: string | null | undefined;
let cache: Shelf = EMPTY;

function read(): Shelf {
  try {
    const next = localStorage.getItem(KEY);
    if (next !== raw) {
      raw = next;
      const p = next ? JSON.parse(next) : {};
      // Spread keeps any older fields a visitor already has stored
      cache = {
        ...p,
        savedIds: Array.isArray(p.savedIds) ? p.savedIds : [],
        recentlyViewedIds: Array.isArray(p.recentlyViewedIds) ? p.recentlyViewedIds : [],
        appliedMap: p.appliedMap && typeof p.appliedMap === "object" ? p.appliedMap : {},
      };
    }
  } catch {
    /* storage blocked: keep the in-memory copy */
  }
  return cache;
}

function write(fn: (s: Shelf) => Shelf) {
  cache = fn(read());
  try {
    raw = JSON.stringify(cache);
    localStorage.setItem(KEY, raw);
  } catch {
    /* storage full or blocked */
  }
  listeners.forEach((l) => l());
}

/** For lib/account */
export const readShelf = read;
export const writeShelf = write;
export const subscribeShelf = (l: () => void) => subscribe(l);
/** Leaves nothing behind for the next person on this device */
export const forgetShelf = () => write(() => EMPTY);
export const NOTE_MAX = 500;
const without = <T,>(o: Record<string, T> | undefined, id: string) => { const { [id]: _gone, ...rest } = o || {}; void _gone; return rest; };
const stamp = (s: Shelf, id: string) => ({ ...s.stamps, [id]: Date.now() });

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === KEY && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export const useShelf = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export function toggleSaved(id: string, title: string): boolean {
  const on = !read().savedIds.includes(id);
  const { notes, appliedAt, appliedMap: { [id]: status } } = read(), note = notes?.[id], at = appliedAt?.[id];
  write((s) => {
    const appliedMap = { ...s.appliedMap };
    if (!on) delete appliedMap[id]; // otherwise it would stay on the Saved page
    return { ...s, appliedMap, ...(on ? {} : { notes: without(s.notes, id), appliedAt: without(s.appliedAt, id) }), stamps: stamp(s, id), savedIds: on ? [id, ...s.savedIds] : s.savedIds.filter((x) => x !== id) };
  });
  if (!on) toast("Removed from Saved", { label: "Undo", run: () => write((s) => ({
    ...s, stamps: stamp(s, id), savedIds: [id, ...s.savedIds.filter((x) => x !== id)],
    ...(status ? { appliedMap: { ...s.appliedMap, [id]: status } } : {}), ...(note ? { notes: { ...s.notes, [id]: note } } : {}), ...(at ? { appliedAt: { ...s.appliedAt, [id]: at } } : {}),
  })) });
  track(on ? "bookmark_add" : "bookmark_remove", { item_id: id, item_name: title });
  return on;
}
export function setStatus(id: string, status: Status | null, title = "") {
  write((s) => {
    const appliedMap = { ...s.appliedMap };
    if (status) appliedMap[id] = status;
    else delete appliedMap[id];
    const savedIds = status && !s.savedIds.includes(id) ? [id, ...s.savedIds] : s.savedIds;
    const appliedAt = !status ? without(s.appliedAt, id) : s.appliedAt?.[id] ? s.appliedAt : { ...s.appliedAt, [id]: Date.now() };
    return { ...s, appliedMap, appliedAt, stamps: stamp(s, id), savedIds };
  });
  if (status) track("application_status_update", { item_id: id, status, item_name: title });
}
/** A private note. Saves the listing too, so the note has somewhere to live. */
export function setNote(id: string, text: string) {
  const note = text.trim().slice(0, NOTE_MAX);
  if (note === (read().notes?.[id] || "")) return;
  write((s) => ({ ...s, notes: note ? { ...s.notes, [id]: note } : without(s.notes, id), stamps: stamp(s, id), savedIds: s.savedIds.includes(id) ? s.savedIds : [id, ...s.savedIds] }));
}
export function recordView(id: string) {
  if (read().recentlyViewedIds[0] === id) return;
  write((s) => ({ ...s, recentlyViewedIds: [id, ...s.recentlyViewedIds.filter((x) => x !== id)].slice(0, 12) }));
}
export const clearShelf = () => write((s) => {
  const at = Date.now();
  return { ...s, savedIds: [], appliedMap: {}, notes: {}, appliedAt: {}, stamps: { ...s.stamps, ...Object.fromEntries([...s.savedIds, ...Object.keys(s.appliedMap)].map((id) => [id, at])) } };
});
export const setProfile = (p: Profile) => write((s) => ({ ...s, profile: { ...s.profile, ...p, t: Date.now() } }));

/* The clock. Pages are built once, so "days left" is worked out in the browser and is null on the server. */
let now = 0;
const tick = () => (now ||= Date.now());
const never = () => () => {};
const noTime = () => null;
export const useNow = (): number | null => useSyncExternalStore(never, tick, noTime);

/* Toasts */
export type Toast = { id: number; text: string; action?: { label: string; run: () => void } };
let toasts: Toast[] = [];
const NONE: Toast[] = [];
const toastListeners = new Set<() => void>();
const emit = () => toastListeners.forEach((l) => l());
let nextId = 1;
export function dismiss(id: number) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}
export function toast(text: string, action?: Toast["action"]) {
  const id = nextId++;
  toasts = [...toasts.slice(-1), { id, text, action }];
  emit();
  setTimeout(() => dismiss(id), action ? 9000 : 3200);
}
const onToast = (l: () => void) => {
  toastListeners.add(l);
  return () => void toastListeners.delete(l);
};
export const useToasts = () => useSyncExternalStore(onToast, () => toasts, () => NONE);
