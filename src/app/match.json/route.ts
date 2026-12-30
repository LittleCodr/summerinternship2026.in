import { LISTINGS } from "@/lib/catalog";

// Built once. The reminder service reads this to find what's new for each person's field and city.
export const dynamic = "force-static";
export const GET = () => Response.json(LISTINGS.map((x) => ({ id: x.id, t: x.title, o: x.org, d: x.domain, c: x.city, r: x.mode === "Remote" ? 1 : 0, by: x.deadline })));
