export type City = {
  key: string;
  name: string;
  lat: number;
  lng: number;
  match: RegExp;
};

/** Order matters only for ties; the earliest mention in a location string wins. */
export const CITIES: City[] = [
  { key: "delhi-ncr", name: "Delhi NCR", lat: 28.6, lng: 77.2, match: /delhi|noida|gurugram|gurgaon|ghaziabad|faridabad|bulandshahr|sonipat|sonepat/i },
  { key: "bangalore", name: "Bengaluru", lat: 12.97, lng: 77.59, match: /bangalore|bengaluru|hosur/i },
  { key: "mumbai", name: "Mumbai", lat: 19.08, lng: 72.88, match: /mumbai|thane|vasai/i },
  { key: "hyderabad", name: "Hyderabad", lat: 17.39, lng: 78.49, match: /hyderabad|secunderabad|sangareddy|patancheru/i },
  { key: "chennai", name: "Chennai", lat: 13.08, lng: 80.27, match: /chennai|kalpakkam/i },
  { key: "pune", name: "Pune", lat: 18.52, lng: 73.86, match: /pune|pabal/i },
  { key: "jaipur", name: "Jaipur", lat: 26.91, lng: 75.79, match: /jaipur|alwar/i },
  { key: "lucknow", name: "Lucknow", lat: 26.85, lng: 80.95, match: /lucknow/i },
  { key: "kolkata", name: "Kolkata", lat: 22.57, lng: 88.36, match: /kolkata/i },
  { key: "ahmedabad", name: "Ahmedabad", lat: 23.02, lng: 72.57, match: /ahmedabad|gandhinagar|anand|nazira/i },
  { key: "agra", name: "Agra", lat: 27.18, lng: 78.01, match: /agra\b|firozabad|bharatpur/i },
  { key: "jodhpur", name: "Jodhpur", lat: 26.24, lng: 73.02, match: /jodhpur/i },
  { key: "chandigarh", name: "Chandigarh", lat: 30.73, lng: 76.78, match: /chandigarh|mohali|ajit singh|ropar|ambala/i },
  { key: "kochi", name: "Kochi", lat: 9.93, lng: 76.27, match: /kochi|aluva|^keralam?$/i },
  { key: "trivandrum", name: "Thiruvananthapuram", lat: 8.52, lng: 76.94, match: /thiruvananthapuram|valiamala|nagercoil/i },
  { key: "patna", name: "Patna", lat: 25.59, lng: 85.14, match: /patna|arrah|bhagalpur/i },
  { key: "indore", name: "Indore", lat: 22.72, lng: 75.86, match: /indore|dewas/i },
  { key: "bhopal", name: "Bhopal", lat: 23.26, lng: 77.41, match: /bhopal|^madhya pradesh$/i },
  { key: "surat", name: "Surat", lat: 21.17, lng: 72.83, match: /surat\b/i },
  { key: "vadodara", name: "Vadodara", lat: 22.31, lng: 73.18, match: /vadodara/i },
  { key: "nagpur", name: "Nagpur", lat: 21.15, lng: 79.09, match: /nagpur|akola/i },
  { key: "bhubaneswar", name: "Bhubaneswar", lat: 20.3, lng: 85.82, match: /bhubaneswar|rourkela/i },
  { key: "jamshedpur", name: "Jamshedpur", lat: 22.8, lng: 86.2, match: /jamshedpur|ranchi|dhanbad|hazaribagh|bokaro/i },
  { key: "coimbatore", name: "Coimbatore", lat: 11.02, lng: 76.96, match: /coimbatore|palakkad|karur/i },
  { key: "tiruchirappalli", name: "Tiruchirappalli", lat: 10.79, lng: 78.7, match: /tiruchirappalli|karaikal|tenkasi|madurai/i },
  { key: "mysuru", name: "Mysuru", lat: 12.3, lng: 76.65, match: /mysuru|hubballi/i },
  { key: "mangaluru", name: "Mangaluru", lat: 12.91, lng: 74.86, match: /surathkal|mangaluru|calicut/i },
  { key: "goa", name: "Goa", lat: 15.49, lng: 73.83, match: /goa\b|panaji|vasco/i },
  { key: "visakhapatnam", name: "Visakhapatnam", lat: 17.69, lng: 83.22, match: /visakhapatnam|tadepalligudem/i },
  { key: "tirupati", name: "Tirupati", lat: 13.63, lng: 79.42, match: /tirupati|kurnool|sriharikota/i },
  { key: "warangal", name: "Warangal", lat: 17.97, lng: 79.59, match: /warangal|karimnagar/i },
  { key: "varanasi", name: "Varanasi", lat: 25.32, lng: 82.97, match: /varanasi/i },
  { key: "prayagraj", name: "Prayagraj", lat: 25.44, lng: 81.85, match: /prayagraj|allahabad/i },
  { key: "kanpur", name: "Kanpur", lat: 26.45, lng: 80.33, match: /kanpur|^uttar pradesh$/i },
  { key: "dehradun", name: "Dehradun", lat: 30.32, lng: 78.03, match: /dehradun|roorkee|garhwal|^uttarakhand$/i },
  { key: "raipur", name: "Raipur", lat: 21.25, lng: 81.63, match: /raipur|bhilai|korba|raigarh/i },
  { key: "guwahati", name: "Guwahati", lat: 26.14, lng: 91.74, match: /guwahati|silchar|shillong|sohra|umiam/i },
  { key: "imphal", name: "Imphal", lat: 24.82, lng: 93.94, match: /imphal|dimapur|aizawl|agartala/i },
  { key: "itanagar", name: "Itanagar", lat: 27.08, lng: 93.61, match: /papum|\bjote\b/i },
  { key: "sikkim", name: "Ravangla", lat: 27.3, lng: 88.36, match: /ravangla|sikkim/i },
  { key: "srinagar", name: "Srinagar", lat: 34.08, lng: 74.8, match: /srinagar/i },
  { key: "hamirpur", name: "Hamirpur", lat: 31.68, lng: 76.52, match: /hamirpur|mandi|una\b/i },
  { key: "jalandhar", name: "Jalandhar", lat: 31.33, lng: 75.58, match: /jalandhar/i },
  { key: "kurukshetra", name: "Kurukshetra", lat: 29.97, lng: 76.88, match: /kurukshetra|karnal|bhiwani/i },
  { key: "kharagpur", name: "Kharagpur", lat: 22.35, lng: 87.23, match: /kharagpur|durgapur|malda/i },
  { key: "pilani", name: "Pilani", lat: 28.36, lng: 75.6, match: /pilani|ganganagar/i },
  { key: "dharwad", name: "Dharwad", lat: 15.46, lng: 75.01, match: /dharwad/i },
  { key: "kota", name: "Kota", lat: 25.21, lng: 75.86, match: /kota\b/i },
  { key: "udaipur", name: "Udaipur", lat: 24.58, lng: 73.71, match: /udaipur/i },
  { key: "ujjain", name: "Ujjain", lat: 23.18, lng: 75.78, match: /ujjain/i },
  { key: "nilgiris", name: "The Nilgiris", lat: 11.42, lng: 76.86, match: /kotagiri|nilgiris/i },
  { key: "bheemunipatnam", name: "Bheemunipatnam", lat: 17.89, lng: 83.45, match: /bheemunipatnam/i },
  { key: "jabalpur", name: "Jabalpur", lat: 23.18, lng: 79.99, match: /jabalpur/i },
];

const byKey = new Map(CITIES.map((c) => [c.key, c]));
export const cityName = (key: string) => byKey.get(key)?.name ?? "";

export function cityOf(location: string): string {
  let best = "";
  let at = Infinity;
  for (const c of CITIES) {
    const m = c.match.exec(location);
    if (m && m.index < at) {
      at = m.index;
      best = c.key;
    }
  }
  return best;
}
