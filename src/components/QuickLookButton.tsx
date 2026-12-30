"use client";

import { Maximize2 } from "lucide-react";
import type { Lite } from "@/lib/listing";
import { loadBody } from "@/lib/catalog-client";
import { openQuick } from "@/lib/quick";

export default function QuickLookButton({ x }: { x: Lite }) {
  return (
    <button
      type="button" className="btn btn-quiet btn-sm" style={{ width: 40, padding: 0 }} aria-label={`Quick look at ${x.title}`} title="Quick look"
      onPointerEnter={() => void loadBody(x.id).catch(() => {})}
      onClick={(e) => openQuick(x, e.currentTarget.closest("[data-card]"))}
    >
      <Maximize2 className="icon" strokeWidth={2.2} />
    </button>
  );
}
