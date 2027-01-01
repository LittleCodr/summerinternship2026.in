import { LISTINGS } from "@/lib/catalog";
import { SUMMER_COPIES } from "@/lib/internships";

// Summer copies stay out, or the weekly email would call them new. Built once. The reminder service reads this to find what's new for each person's field and city.
export const dynamic = "force-static";
export const GET = () => Response.json(LISTINGS.filter((x) => !SUMMER_COPIES.has(x.id)).map((x) => ({ id: x.id, t: x.title, o: x.org, d: x.domain, c: x.city, r: x.mode === "Remote" ? 1 : 0, by: x.deadline })));
