/**
 * One projection for the whole map: Lambert conformal conic with the standard parallels used for India.
 * The outline files and the listing pins both go through it, so they always line up.
 */
const RAD = Math.PI / 180;
const p1 = 12.47 * RAD, p2 = 35.17 * RAD, p0 = 23 * RAD, l0 = 80 * RAD;
const t = (p) => Math.tan(Math.PI / 4 + p / 2);
const n = Math.log(Math.cos(p1) / Math.cos(p2)) / Math.log(t(p2) / t(p1));
const F = (Math.cos(p1) * t(p1) ** n) / n;
const r0 = F / t(p0) ** n;
/** Chosen so India fills a box of about 1000 x 1146 */
const SCALE = 2168, X = 415, Y = 545;

export const MAP_W = 1000;
export const MAP_H = 1146;
/** @param {number} lng @param {number} lat @returns {[number, number]} */
export function project(lng, lat) {
  const r = F / t(lat * RAD) ** n;
  const a = n * (lng * RAD - l0);
  return [X + SCALE * r * Math.sin(a), Y - SCALE * (r0 - r * Math.cos(a))];
}
