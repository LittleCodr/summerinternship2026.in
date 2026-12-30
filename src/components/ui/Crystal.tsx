import { crystalPath } from "@/lib/crystal";

export default function Crystal({ seed, className, width = 3 }: { seed: string; className?: string; width?: number }) {
  return (
    <svg viewBox="-100 -100 200 200" className={className} aria-hidden="true">
      <path d={crystalPath(seed)} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
