"use client";

import React from "react";

const FLAKES = [
  { left: "6%", size: 4, delay: "0s", duration: "13s", opacity: 0.55 },
  { left: "14%", size: 3, delay: "2.5s", duration: "16s", opacity: 0.4 },
  { left: "23%", size: 5, delay: "1s", duration: "12s", opacity: 0.6 },
  { left: "34%", size: 3, delay: "4s", duration: "15s", opacity: 0.45 },
  { left: "46%", size: 4, delay: "0.8s", duration: "14s", opacity: 0.5 },
  { left: "58%", size: 3, delay: "3.2s", duration: "17s", opacity: 0.4 },
  { left: "69%", size: 5, delay: "1.6s", duration: "12.5s", opacity: 0.6 },
  { left: "79%", size: 4, delay: "4.5s", duration: "15s", opacity: 0.5 },
  { left: "88%", size: 3, delay: "2s", duration: "14s", opacity: 0.45 },
  { left: "94%", size: 4, delay: "0.4s", duration: "13.5s", opacity: 0.55 },
];

export default function Snowfall() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-[2]"
    >
      {FLAKES.map((flake, idx) => (
        <span
          key={idx}
          className="absolute -top-4 rounded-full bg-white animate-snow-fall"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            boxShadow: "0 0 8px rgba(255,255,255,0.85)",
          }}
        />
      ))}
    </div>
  );
}
