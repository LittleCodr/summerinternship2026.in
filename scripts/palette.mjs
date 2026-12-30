// One colour in, a full palette out. Usage: node scripts/palette.mjs "#3986D8"
//   main   = your brand colour
//   accent = main hue - 137.5 deg (the golden angle), brightness 95%
//   light  = main hue, saturation cut by 61.8%, brightness 81%
//   dark   = main hue and saturation, brightness x 0.382
// Prints hex and oklch() values for the tokens at the top of src/app/globals.css.
const hex = process.argv[2] || "#3986D8";
const [r, g, b] = hex.replace("#", "").match(/../g).map((x) => parseInt(x, 16) / 255);

function toHsb(r, g, b) {
  const max = Math.max(r, g, b), c = max - Math.min(r, g, b);
  let h = 0;
  if (c) h = max === r ? ((g - b) / c) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4;
  return [(h * 60 + 360) % 360, max ? c / max : 0, max];
}
function fromHsb(h, s, v) {
  const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return [f(5), f(3), f(1)];
}
function toOklch([r, g, b]) {
  const l = [r, g, b].map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const L = Math.cbrt(0.4122214708 * l[0] + 0.5363325363 * l[1] + 0.0514459929 * l[2]);
  const M = Math.cbrt(0.2119034982 * l[0] + 0.6806995451 * l[1] + 0.1073969566 * l[2]);
  const S = Math.cbrt(0.0883024619 * l[0] + 0.2817188376 * l[1] + 0.6299787005 * l[2]);
  const A = 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S;
  const B = 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S;
  const li = 0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S;
  return `oklch(${li.toFixed(3)} ${Math.hypot(A, B).toFixed(3)} ${((Math.atan2(B, A) * 180) / Math.PI + 360).toFixed(1) % 360})`;
}
const toHex = (c) => "#" + c.map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("");

const [h, s, v] = toHsb(r, g, b);
const palette = {
  main: fromHsb(h, s, v),
  accent: fromHsb((h - 137.5 + 360) % 360, s, 0.95),
  light: fromHsb(h, s * 0.382, 0.81),
  dark: fromHsb(h, s, v * 0.382),
};
console.log(`main hue ${h.toFixed(1)} deg`);
for (const [name, c] of Object.entries(palette)) console.log(name.padEnd(7), toHex(c), toOklch(c));
