/**
 * Splits listing descriptions into small static files, so quick look fetches about 10 KB, not the whole catalogue.
 * The reminder service (reminders/worker.ts) also reads the title (t), organisation (o) and deadline (by) from here.
 * Runs by itself before `npm run dev` and `npm run build`. Plain files, because Cloudflare's Next adapter
 * can't deploy a prerendered route handler that has a parameter in its path.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { SHARDS, shardOf } from "../src/lib/shard.mjs";

const root = new URL("../", import.meta.url);
const all = JSON.parse(readFileSync(new URL("src/data/internships.json", root), "utf8"));
const out = new URL("public/listing-data/", root);
mkdirSync(out, { recursive: true });
const files = Array.from({ length: SHARDS }, () => ({}));
for (const i of all) files[shardOf(i.id)][i.id] = { t: i.title, o: i.organization || "", by: i.deadline || "", d: i.description || "", b: i.contentBlocks || [] };
files.forEach((f, n) => writeFileSync(new URL(`${n}.json`, out), JSON.stringify(f)));
console.log(`listing-data: ${all.length} descriptions in ${SHARDS} files`);
