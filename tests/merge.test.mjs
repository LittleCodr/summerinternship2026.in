import assert from "node:assert/strict";
import test from "node:test";
import { codeOf, fromShelf, merge, readCloud, same, toShelf } from "../src/lib/merge.ts";

const E = { savedIds: [], recentlyViewedIds: [], appliedMap: {} };
test("lists from two devices join", () => {
  const a = fromShelf({ ...E, savedIds: ["a", "b"], appliedMap: { b: "Applied" } }), b = fromShelf({ ...E, savedIds: ["b", "c"] });
  const m = toShelf(merge(a, b), E);
  assert.deepEqual([...m.savedIds].sort(), ["a", "b", "c"]);
  assert.equal(m.appliedMap.b, "Applied");
});
test("a removal beats an older copy, and saving again beats the removal", () => {
  const saved = fromShelf({ ...E, savedIds: ["a"], stamps: { a: 5 } }), gone = fromShelf({ ...E, stamps: { a: 9 } }), back = fromShelf({ ...E, savedIds: ["a"], stamps: { a: 12 } });
  assert.deepEqual(toShelf(merge(saved, gone), E).savedIds, []);
  assert.deepEqual(toShelf(merge(merge(saved, gone), back), E).savedIds, ["a"]);
});
test("the order of merging never matters, and merging twice changes nothing", () => {
  let seed = 7;
  const r = (n) => (seed = (seed * 16807) % 2147483647) % n;
  const any = () => ({ items: Object.fromEntries(Array.from({ length: 8 }, () => [`k${r(10)}`, r(3) ? { t: r(4) + 1, ...(r(2) ? { s: ["Applied", "Interviewing", "Offer", "Rejected"][r(4)] } : {}), ...(r(3) ? {} : { n: `note ${r(3)}` }), ...(r(3) ? {} : { a: r(3) + 1 }) } : { t: r(4) + 1, x: true }])), recent: [], profile: {} });
  for (let i = 0; i < 2000; i++) {
    const a = any(), b = any(), c = any();
    assert.ok(same(merge(a, b), merge(b, a)));
    assert.ok(same(merge(merge(a, b), c), merge(a, merge(b, c))));
    assert.ok(same(merge(merge(a, b), b), merge(a, b)));
    assert.ok(same(fromShelf(toShelf(merge(a, b), E)), merge(a, b)));
  }
});
test("bad data in the database is ignored", () => {
  assert.deepEqual(readCloud({ items: { a: null, b: { t: "x" }, c: { t: 3, s: "<b>" } }, recent: [1, "z"], profile: { name: 5, auto: "yes" } }), { items: { c: { t: 3 } }, recent: ["z"], profile: {} });
  assert.deepEqual(readCloud(null), { items: {}, recent: [], profile: {} });
});
test("notes and dates travel with their listing, and looking at a page is not a change worth writing", () => {
  const s = { ...E, savedIds: ["a"], appliedMap: { a: "Offer" }, notes: { a: "Call Priya" }, appliedAt: { a: 7 }, stamps: { a: 5 } };
  const back = toShelf(merge(fromShelf(E), fromShelf(s)), E);
  assert.deepEqual([back.notes, back.appliedAt, back.appliedMap], [{ a: "Call Priya" }, { a: 7 }, { a: "Offer" }]);
  assert.equal(codeOf(fromShelf(s)), codeOf(fromShelf({ ...s, recentlyViewedIds: ["z"] })));
  assert.notEqual(codeOf(fromShelf(s)), codeOf(fromShelf({ ...s, notes: { a: "Call Ravi" } })));
});
