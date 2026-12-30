"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useSheet, wakeAccount } from "@/lib/account";
import { useQuick } from "@/lib/quick";
import Toaster from "./ui/Toaster";

const QuickLook = dynamic(() => import("./QuickLook"), { ssr: false });
const Sheet = dynamic(() => import("./Sheet"), { ssr: false });

export default function Overlays() {
  const q = useQuick(), sheet = useSheet();
  useEffect(() => wakeAccount(), []);
  return (
    <>
      {q && <QuickLook key={q.x.id} x={q.x} from={q.from} />}
      {sheet && <Sheet sheet={sheet} />}
      <Toaster />
    </>
  );
}
