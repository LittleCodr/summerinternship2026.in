"use client";

import dynamic from "next/dynamic";
import { useQuick } from "@/lib/quick";
import Toaster from "./ui/Toaster";

const QuickLook = dynamic(() => import("./QuickLook"), { ssr: false });

export default function Overlays() {
  const q = useQuick();
  return (
    <>
      {q && <QuickLook key={q.x.id} x={q.x} from={q.from} />}
      <Toaster />
    </>
  );
}
