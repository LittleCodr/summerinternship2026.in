"use client";

import React from "react";

export function ButtonSnowCap() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 140 26"
      fill="none"
      className="pointer-events-none absolute -top-[4px] -left-[2px] w-[calc(100%+4px)] h-6 overflow-visible"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="snowGradBtn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#F1F7FE" />
          <stop offset="100%" stopColor="#D7E8F9" stopOpacity="0.92" />
        </linearGradient>
      </defs>
      {/* Drifted snow cap across top edge */}
      <path
        d="M12 6 C22 1, 38 1, 52 3 C68 5, 82 1, 98 1 C114 1, 126 3, 134 8 C137 10, 136 13, 132 12 C128 11, 124 8, 114 8 C102 8, 92 10, 80 8 C66 6, 52 9, 38 7 C26 5, 18 9, 12 9 C9 9, 9 7, 12 6 Z"
        fill="url(#snowGradBtn)"
      />
      {/* Delicate icicles on right corner */}
      <path d="M126 10 L128 21 L130 11 Z" fill="#E8F3FF" opacity="0.9" />
      <path d="M132 11 L133.5 18 L135 11 Z" fill="#DCEBFB" opacity="0.85" />
    </svg>
  );
}

export function CardSnowCap({ showIcicles = false }: { showIcicles?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 24"
      fill="none"
      className="pointer-events-none absolute -top-[4px] left-0 w-full h-6 overflow-visible"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="snowGradCard" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F2F8FF" />
          <stop offset="100%" stopColor="#DCEBFB" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <path
        d="M4 9 C14 1, 34 0, 56 3 C74 5, 92 2, 112 2 C134 2, 156 1, 174 6 C178 7, 178 11, 172 11 C160 11, 146 7, 128 8 C110 9, 94 7, 74 8 C54 9, 34 6, 16 11 C8 13, 2 12, 4 9 Z"
        fill="url(#snowGradCard)"
      />
      {showIcicles && (
        <>
          <path d="M10 11 L12 20 L14 11 Z" fill="#EDF5FF" opacity="0.85" />
          <path d="M164 10 L166 19 L168 10 Z" fill="#EDF5FF" opacity="0.8" />
        </>
      )}
    </svg>
  );
}
