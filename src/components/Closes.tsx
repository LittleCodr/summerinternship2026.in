"use client";

import { closesLabel, daysLeft } from "@/lib/listing";
import { useNow } from "@/lib/shelf";

export default function Closes({ deadline, className }: { deadline: string; className?: string }) {
  const now = useNow();
  const d = now === null ? null : daysLeft(deadline, now);
  return (
    <span className={`${className || ""} nums`} data-soon={d !== null && d <= 7 ? "" : undefined}>
      {closesLabel(deadline, now)}
    </span>
  );
}
