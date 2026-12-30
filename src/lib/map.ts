/** What the India map needs, worked out from the listings. Server only. */
import { LISTINGS } from "./catalog";
import { STATE_HUB_SLUG, stateListings } from "./hubs";
import { photoForState } from "./photos";
import { PLACES } from "./places";
import { STATES } from "./states.mjs";

export type MapState = { c: string; name: string; n: number; ok: number; slug: string; href?: string; img?: string; best?: { title: string; org: string; pay: string } };
/** `lead` is the bigger town this one is folded into while the whole country is showing */
export type MapPlace = { k: string; name: string; s: string; x: number; y: number; n: number; ok?: 1; lead?: string };
export type MapData = { states: MapState[]; places: MapPlace[]; onMap: number; checked: number; remote: number };

const NEAR = 24;

export function mapData(): MapData {
  const here = LISTINGS.filter((x) => x.at);
  const count = new Map<string, { n: number; ok: boolean }>();
  for (const x of here) for (const k of x.at!.split(" ")) {
    const c = count.get(k) || { n: 0, ok: false };
    count.set(k, { n: c.n + 1, ok: c.ok || Boolean(x.ok) });
  }
  const places: MapPlace[] = [...count].map(([k, c]) => {
    const p = PLACES.get(k)!;
    return { k, name: p.name, s: p.state, x: p.x, y: p.y, n: c.n, ...(c.ok ? { ok: 1 as const } : {}) };
  }).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
  const leads: MapPlace[] = [];
  for (const p of places) {
    const lead = leads.find((l) => Math.hypot(l.x - p.x, l.y - p.y) < NEAR);
    if (lead) p.lead = lead.k; else leads.push(p);
  }
  return {
    places,
    states: STATES.map(({ code, name }) => {
      const items = stateListings(code);
      // The best one to show first: details read on the official site, then the highest stated pay
      const best = [...items].sort((a, b) => Number(Boolean(b.ok)) - Number(Boolean(a.ok)) || b.pay - a.pay)[0];
      const slug = STATE_HUB_SLUG.get(code);
      return {
        c: code, name, n: items.length, ok: items.filter((x) => x.ok).length, slug: name.toLowerCase().replace(/[^a-z]+/g, "-"), img: photoForState(code) ?? best?.img,
        ...(slug ? { href: `/${slug}` } : {}), ...(best ? { best: { title: best.title, org: best.org, pay: best.stipend } } : {}),
      };
    }),
    onMap: here.length, checked: here.filter((x) => x.ok).length, remote: LISTINGS.filter((x) => x.mode === "Remote").length,
  };
}
