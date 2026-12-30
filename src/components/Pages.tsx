"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/track";

/** One page view per route. Deliberately avoids useSearchParams, which would stop pages being prerendered. */
export default function Pages() {
  const path = usePathname();
  useEffect(() => {
    track("page_view", { page_path: path + location.search, page_location: location.href, page_title: document.title });
  }, [path]);
  return null;
}
