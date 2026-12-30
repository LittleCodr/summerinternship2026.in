import { ALL_LITE } from "@/lib/catalog";

// Built once. The search and filters fetch this instead of bundling the full catalogue.
export const dynamic = "force-static";
export const GET = () => Response.json(ALL_LITE);
