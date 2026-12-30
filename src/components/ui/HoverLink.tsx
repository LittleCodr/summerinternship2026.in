"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

/** Prefetches when someone points at the link, not when it scrolls into view. Long lists stay quiet on the network. */
export default function HoverLink(props: ComponentProps<typeof Link>) {
  const [near, setNear] = useState(false);
  return (
    <Link
      {...props}
      prefetch={near ? null : false}
      onPointerEnter={(e) => { setNear(true); props.onPointerEnter?.(e); }}
      onFocus={(e) => { setNear(true); props.onFocus?.(e); }}
    />
  );
}
