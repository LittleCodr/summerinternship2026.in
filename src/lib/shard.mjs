/** Which small file a listing's full description lives in. Shared by the site and scripts/listing-data.mjs. */
export const SHARDS = 24;

/** @param {string} id @returns {number} */
export function shardOf(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % SHARDS;
}
