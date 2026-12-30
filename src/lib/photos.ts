/** Which photo goes with which listing. Server only: the browser just gets the file name. */
import data from "@/data/photos.json";

export type PhotoInfo = { what: string; by: string; lic: string; licUrl: string; page: string };
const files = data.files as Record<string, PhotoInfo>;
const org = data.org as Record<string, string>;
const city = data.city as Record<string, string[]>;
const state = data.state as Record<string, string>;

export const PHOTOS = Object.entries(files).map(([id, p]) => ({ id, ...p }));
export const photo = (id: string) => files[id];

const pick = (list: string[], seed: string) => {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
  return list[((h ^ (h >>> 13)) >>> 0) % list.length];
};

/** The organisation's own place if there's a photo of it, then its city, then the mountains for remote work. */
export const photoFor = (name: string, cityKey: string, seed: string) =>
  org[name] ?? pick(city[cityKey] ?? city.remote, seed);

const HUB: Record<string, string> = {
  "iit-internships": org["IIT Kharagpur"], "nit-internships": org["NIT Srinagar"], "iiit-internships": org["IIIT Allahabad"],
  "government-internships": org["Supreme Court of India (Chambers & Registry)"], "research-internships": org["IISc Bangalore"],
  "remote-internships": "chandra-taal-himachal-pradesh", "paid-internships": "ub-city-bengaluru",
  "software-internships": org.Infosys, "ai-ml-internships": "hitec-city-hyderabad", "data-science-internships": "dlf-cyber-city-gurugram",
  "core-engineering-internships": org["Indian Oil Corporation Limited (IOCL)"], "finance-product-internships": "bandra-kurla-complex-mumbai",
  "design-marketing-internships": "hawa-mahal-jaipur", "law-policy-internships": org["Madras High Court"],
  "science-internships": org["National Centre for Biological Sciences (NCBS - TIFR)"],
};
export const photoForState = (code: string): string | undefined => state[code];
export const photoForHub = (slug: string) => HUB[slug] ?? (city[slug.replace("internships-in-", "")] ?? city.remote)[0];
