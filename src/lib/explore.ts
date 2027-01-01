"use client";

/** One set of filters shared by the hero search, the nav search, the field picker and the listings. */
import { useSyncExternalStore } from "react";
import { KINDS, LEGACY_KIND, NO_FILTERS, type Filters } from "./listing";

let filters: Filters = NO_FILTERS;
const subs = new Set<() => void>();
const sub = (l: () => void) => (subs.add(l), () => void subs.delete(l));
export const useFilters = () => useSyncExternalStore(sub, () => filters, () => NO_FILTERS);

const KEYS = ["q", "kind", "domain", "city", "mode", "pay", "duration", "closes", "level", "sort"] as const;

export function setFilters(next: Partial<Filters>, opts: { scroll?: boolean; url?: boolean } = {}) {
  filters = { ...filters, ...next };
  subs.forEach((s) => s());
  if (opts.url !== false && location.pathname === "/") {
    const p = new URLSearchParams();
    for (const k of KEYS) if (filters[k] && filters[k] !== NO_FILTERS[k]) p.set(k, filters[k]);
    if (!filters.leads) p.set("leads", "0");
    const qs = p.toString();
    history.replaceState(history.state, "", qs ? `/?${qs}` : "/");
  }
  if (opts.scroll) document.getElementById("listings")?.scrollIntoView();
}

/** Reads a shared link. Returns true when it carried any filter. */
export function readUrl(params: URLSearchParams): boolean {
  const next: Filters = { ...NO_FILTERS };
  let any = false;
  for (const k of KEYS) {
    const v = params.get(k);
    if (v) { next[k] = v; any = true; }
  }
  if (params.get("leads") === "0") { next.leads = false; any = true; }
  const old = params.get("filter");
  if (old) {
    any = true;
    if (old === "Remote") next.mode = "Remote";
    else next.kind = LEGACY_KIND[old] || "";
  }
  if (!KINDS.some((k) => k.key === next.kind)) next.kind = "";
  if (any) setFilters(next, { url: false });
  return any;
}
