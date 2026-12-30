"use client";

/** Loads the search index and descriptions on demand, once. */
import { useSyncExternalStore } from "react";
import { shardOf, type Block, type Lite } from "./listing";

let all: Lite[] | null = null;
let pending: Promise<Lite[]> | null = null;
let progress = 0;
const subs = new Set<() => void>();
const ping = () => subs.forEach((s) => s());

/** `size` is the uncompressed length, so the progress shown is real bytes read. */
export function loadAll(size = 0): Promise<Lite[]> {
  if (all) return Promise.resolve(all);
  return (pending ||= (async () => {
    try {
      const res = await fetch("/listings.json");
      if (!res.ok) throw new Error(String(res.status));
      if (res.body && size) {
        const reader = res.body.getReader();
        const parts: Uint8Array<ArrayBuffer>[] = [];
        let got = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          parts.push(value);
          got += value.length;
          progress = Math.min(1, got / size);
          ping();
        }
        all = JSON.parse(await new Blob(parts).text());
      } else all = await res.json();
      progress = 1;
      ping();
      return all!;
    } catch (e) {
      pending = null;
      progress = 0;
      ping();
      throw e;
    }
  })());
}

const subscribe = (l: () => void) => (subs.add(l), () => void subs.delete(l));
export const useAll = () => useSyncExternalStore(subscribe, () => all, () => null);
export const useProgress = () => useSyncExternalStore(subscribe, () => progress, () => 0);

const shards = new Map<number, Promise<Record<string, { d: string; b: Block[] }>>>();
export async function loadBody(id: string): Promise<{ d: string; b: Block[] } | undefined> {
  const n = shardOf(id);
  if (!shards.has(n)) {
    shards.set(n, fetch(`/listing-data/${n}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    }));
    shards.get(n)!.catch(() => shards.delete(n));
  }
  return (await shards.get(n)!)[id];
}
