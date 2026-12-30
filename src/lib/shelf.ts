"use client";

/** Saved listings, statuses and history. Lives in the browser only, under the key the site has always used. */
import { useSyncExternalStore } from "react";
import { track } from "./track";

export type Status = "Saved" | "Applied" | "Interviewing";
export type Shelf = { savedIds: string[]; recentlyViewedIds: string[]; appliedMap: Record<string, Status> };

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
  const status = read().appliedMap[id];
  write((s) => {
    const appliedMap = { ...s.appliedMap };
    if (!on) delete appliedMap[id]; // otherwise it would stay on the Saved page
    return { ...s, appliedMap, savedIds: on ? [id, ...s.savedIds] : s.savedIds.filter((x) => x !== id) };
  });
  if (!on) toast("Removed from Saved", { label: "Undo", run: () => (status ? setStatus(id, status) : write((s) => ({ ...s, savedIds: [id, ...s.savedIds.filter((x) => x !== id)] }))) });
  track(on ? "bookmark_add" : "bookmark_remove", { item_id: id, item_name: title });
  return on;
}
export function setStatus(id: string, status: Status | null, title = "") {
  write((s) => {
    const appliedMap = { ...s.appliedMap };
    if (status) appliedMap[id] = status;
    else delete appliedMap[id];
    const savedIds = status && !s.savedIds.includes(id) ? [id, ...s.savedIds] : s.savedIds;
    return { ...s, appliedMap, savedIds };
  });
  if (status) track("application_status_update", { item_id: id, status, item_name: title });
}
export function recordView(id: string) {
  if (read().recentlyViewedIds[0] === id) return;
  write((s) => ({ ...s, recentlyViewedIds: [id, ...s.recentlyViewedIds.filter((x) => x !== id)].slice(0, 12) }));
}
export const clearShelf = () => write((s) => ({ ...s, savedIds: [], appliedMap: {} }));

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
