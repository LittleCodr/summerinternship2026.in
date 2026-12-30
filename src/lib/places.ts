/** Exact places for the map. Finer than CITIES, which groups nearby towns so that filters stay short. */
import { project } from "./geo.mjs";
import { STATES } from "./states.mjs";

export type Place = { key: string; name: string; state: string; x: number; y: number };

/** name, state, latitude, longitude, and other spellings. The name itself always matches. */
const TOWNS: [string, string, number, number, RegExp?][] = [
  ["Mumbai", "mh", 19.08, 72.88], ["Navi Mumbai", "mh", 19.03, 73.03], ["Thane", "mh", 19.22, 72.98], ["Vasai-Virar", "mh", 19.42, 72.82], ["Tarapur", "mh", 19.83, 72.66],
  ["Pune", "mh", 18.52, 73.86], ["Nagpur", "mh", 21.15, 79.09], ["Akola", "mh", 20.7, 77.0], ["Pabal", "mh", 18.83, 74.05],
  ["Bengaluru", "ka", 12.97, 77.59, /bangalore/i], ["Mysuru", "ka", 12.3, 76.65], ["Dharwad", "ka", 15.46, 75.01], ["Hubballi", "ka", 15.36, 75.12], ["Belagavi", "ka", 15.85, 74.5],
  ["Mangaluru", "ka", 12.91, 74.86], ["Surathkal", "ka", 13.01, 74.79], ["Ballari", "ka", 15.14, 76.92, /bellary/i], ["Kolar Gold Fields", "ka", 12.96, 78.27],
  ["Hyderabad", "tg", 17.39, 78.49], ["Secunderabad", "tg", 17.44, 78.5], ["Sangareddy", "tg", 17.6, 78.09], ["Patancheru", "tg", 17.53, 78.26], ["Warangal", "tg", 17.97, 79.59], ["Karimnagar", "tg", 18.44, 79.13],
  ["Chennai", "tn", 13.08, 80.27], ["Kalpakkam", "tn", 12.52, 80.16], ["Hosur", "tn", 12.74, 77.83], ["Tenkasi", "tn", 8.96, 77.31], ["Coimbatore", "tn", 11.02, 76.96], ["Tiruchirappalli", "tn", 10.79, 78.7],
  ["Madurai", "tn", 9.93, 78.12], ["Karur", "tn", 10.96, 78.08], ["Kotagiri", "tn", 11.42, 76.86], ["Nagercoil", "tn", 8.18, 77.41], ["Kudankulam", "tn", 8.17, 77.71],
  ["Delhi", "dl", 28.61, 77.21, /delhi(?!-)/i], ["Gurugram", "hr", 28.46, 77.03, /gurgaon/i], ["Faridabad", "hr", 28.41, 77.32], ["Sonipat", "hr", 28.99, 77.02, /sonepat/i], ["Karnal", "hr", 29.69, 76.99],
  ["Kurukshetra", "hr", 29.97, 76.88], ["Ambala", "hr", 30.38, 76.78], ["Bhiwani", "hr", 28.79, 76.14], ["Panipat", "hr", 29.39, 76.96],
  ["Noida", "up", 28.54, 77.39, /(?<!greater )noida/i], ["Greater Noida", "up", 28.47, 77.5], ["Ghaziabad", "up", 28.67, 77.45], ["Lucknow", "up", 26.85, 80.95], ["Agra", "up", 27.18, 78.01, /\bagra\b/i], ["Kanpur", "up", 26.45, 80.33],
  ["Varanasi", "up", 25.32, 82.97], ["Prayagraj", "up", 25.44, 81.85, /allahabad/i], ["Firozabad", "up", 27.15, 78.4], ["Amroha", "up", 28.9, 78.47], ["Bulandshahr", "up", 28.41, 77.85], ["Mathura", "up", 27.49, 77.67],
  ["Jaipur", "rj", 26.91, 75.79], ["Jodhpur", "rj", 26.24, 73.02], ["Kota", "rj", 25.21, 75.86, /\bkota\b/i], ["Pilani", "rj", 28.36, 75.6], ["Alwar", "rj", 27.55, 76.63], ["Bharatpur", "rj", 27.22, 77.49], ["Sri Ganganagar", "rj", 29.9, 73.88], ["Rawatbhata", "rj", 24.93, 75.59], ["Udaipur", "rj", 24.58, 73.71],
  ["Ahmedabad", "gj", 23.02, 72.57], ["Gandhinagar", "gj", 23.22, 72.65], ["Surat", "gj", 21.17, 72.83], ["Vadodara", "gj", 22.31, 73.18], ["Anand", "gj", 22.56, 72.93, /\banand\b/i], ["Jamnagar", "gj", 22.47, 70.06], ["Kakrapar", "gj", 21.24, 73.35],
  ["Indore", "mp", 22.72, 75.86], ["Bhopal", "mp", 23.26, 77.41], ["Jabalpur", "mp", 23.18, 79.99], ["Dewas", "mp", 22.96, 76.05], ["Ujjain", "mp", 23.18, 75.78],
  ["Raipur", "cg", 21.25, 81.63], ["Bhilai", "cg", 21.21, 81.38], ["Bilaspur", "cg", 22.08, 82.14], ["Korba", "cg", 22.35, 82.69], ["Raigarh", "cg", 21.9, 83.4],
  ["Kolkata", "wb", 22.57, 88.36], ["Kharagpur", "wb", 22.35, 87.23], ["Durgapur", "wb", 23.52, 87.31], ["Malda", "wb", 25.01, 88.14], ["Haldia", "wb", 22.07, 88.07],
  ["Patna", "br", 25.59, 85.14], ["Arrah", "br", 25.56, 84.66], ["Bhagalpur", "br", 25.24, 86.97], ["Barauni", "br", 25.47, 85.97],
  ["Jamshedpur", "jh", 22.8, 86.2], ["Ranchi", "jh", 23.34, 85.31], ["Dhanbad", "jh", 23.8, 86.43], ["Hazaribagh", "jh", 23.99, 85.36], ["Bokaro", "jh", 23.67, 86.15], ["Deoghar", "jh", 24.48, 86.7],
  ["Bhubaneswar", "od", 20.3, 85.82], ["Rourkela", "od", 22.26, 84.85], ["Paradip", "od", 20.32, 86.61],
  ["Visakhapatnam", "ap", 17.69, 83.22], ["Tirupati", "ap", 13.63, 79.42], ["Kurnool", "ap", 15.83, 78.04], ["Tadepalligudem", "ap", 16.81, 81.53], ["Amaravati", "ap", 16.51, 80.52], ["Sriharikota", "ap", 13.72, 80.23], ["Bheemunipatnam", "ap", 17.89, 83.45],
  ["Kochi", "kl", 9.93, 76.27, /ernakulam/i], ["Aluva", "kl", 10.11, 76.36], ["Thiruvananthapuram", "kl", 8.52, 76.94], ["Valiamala", "kl", 8.62, 77.03], ["Kozhikode", "kl", 11.26, 75.78, /calicut/i], ["Palakkad", "kl", 10.79, 76.65], ["Kasaragod", "kl", 12.5, 74.99],
  ["Farmagudi", "ga", 15.41, 73.98], ["Cuncolim", "ga", 15.18, 73.99], ["Dona Paula", "ga", 15.46, 73.81], ["Vasco da Gama", "ga", 15.4, 73.81],
  ["Dehradun", "uk", 30.32, 78.03], ["Roorkee", "uk", 29.87, 77.89], ["Nainital", "uk", 29.39, 79.45], ["Srinagar, Garhwal", "uk", 30.22, 78.78, /garhwal/i],
  ["Mohali", "pb", 30.7, 76.72, /ajit singh nagar/i], ["Jalandhar", "pb", 31.33, 75.58], ["Ropar", "pb", 30.97, 76.53], ["Chandigarh", "ch", 30.73, 76.78],
  ["Hamirpur", "hp", 31.68, 76.52], ["Mandi", "hp", 31.71, 76.93, /\bmandi\b/i], ["Una", "hp", 31.47, 76.27, /\buna\b/i], ["Palampur", "hp", 32.11, 76.54], ["Tirthan Valley", "hp", 31.64, 77.35],
  ["Srinagar", "jk", 34.08, 74.8, /srinagar(?!.*garhwal)/i], ["Leh", "la", 34.16, 77.58, /\bleh\b/i], ["Kargil", "la", 34.56, 76.13],
  ["Guwahati", "as", 26.14, 91.74], ["Silchar", "as", 24.83, 92.78], ["Nazira", "as", 26.92, 94.74],
  ["Shillong", "ml", 25.57, 91.88], ["Sohra", "ml", 25.28, 91.72], ["Umiam", "ml", 25.67, 91.91], ["Jote", "ar", 27.15, 93.72], ["Ravangla", "sk", 27.3, 88.36], ["Agartala", "tr", 23.83, 91.29], ["Aizawl", "mz", 23.73, 92.72],
  ["Imphal", "mn", 24.82, 93.94], ["Dimapur", "nl", 25.91, 93.73, /(?<!chumukedima, )dimapur/i], ["Chumukedima", "nl", 25.79, 93.78], ["Chizami", "nl", 25.6, 94.4], ["Karaikal", "py", 10.93, 79.83],
  ["Sri Vijaya Puram", "an", 11.67, 92.74], ["Wandoor", "an", 11.6, 92.61],
];
/** A calm spot inside each state, for programmes that cover all of it */
const MIDDLE: Record<string, [number, number]> = {
  as: [26.5, 93.2], ar: [28.1, 94.6], mn: [24.6, 93.7], ml: [25.5, 90.6], mz: [23.1, 92.8], nl: [26.2, 94.6], sk: [27.6, 88.45], tr: [23.6, 91.7],
  jh: [23.6, 85.0], up: [27.2, 80.2], mp: [23.6, 78.4], kl: [10.4, 76.4], uk: [30.1, 79.3], ka: [14.6, 75.9], ga: [15.35, 74.05],
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, "-");
const make = (key: string, name: string, state: string, lat: number, lng: number): Place => {
  const [x, y] = project(lng, lat);
  return { key, name, state, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
};
const towns = TOWNS.map(([name, state, lat, lng, also]) => ({
  place: make(slug(name), name, state, lat, lng),
  test: (t: string) => (also && /[?\\]/.test(also.source) ? also.test(t) : t.toLowerCase().includes(name.toLowerCase()) || Boolean(also?.test(t))),
}));
const wide = STATES.filter((s) => MIDDLE[s.code]).map((s) => ({ place: make(`all-${s.code}`, `Across ${s.name}`, s.code, ...MIDDLE[s.code]), test: (t: string) => new RegExp(`\\b${s.name === "Kerala" ? "Keralam?" : s.name}\\b`, "i").test(t) }));

/** Places by key. Look one up with PLACES.get(). */
export const PLACES = new Map([...towns, ...wide].map((t) => [t.place.key, t.place]));

/** Every place a listing names. A state on its own only counts when no town is given. */
export function placesOf(location: string, exact?: string[]): string[] {
  const find = (text: string) => {
    const hit = towns.filter((t) => t.test(text));
    return (hit.length ? hit : wide.filter((t) => t.test(text))).map((t) => t.place.key);
  };
  return [...new Set(exact ? exact.flatMap(find) : find(location))];
}
