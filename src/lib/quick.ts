"use client";

import { useSyncExternalStore } from "react";
import type { Lite } from "./listing";

type Quick = { x: Lite; from: Element | null } | null;
let quick: Quick = null;
const subs = new Set<() => void>();
const sub = (l: () => void) => (subs.add(l), () => void subs.delete(l));
const set = (q: Quick) => { quick = q; subs.forEach((s) => s()); };
export const openQuick = (x: Lite, from: Element | null) => set({ x, from });
export const closeQuick = () => set(null);
export const useQuick = () => useSyncExternalStore(sub, () => quick, () => null);
