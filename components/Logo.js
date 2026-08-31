"use client";

import { useState } from "react";

/**
 * ADNOC Schools logo. Loads /logo.png from the public folder;
 * if the file isn't there yet, falls back to the MZ emblem.
 *
 * `size`   — rendered square size in px
 * `radius` — border radius of the container
 * `glow`   — adds the blue glow (for dark backgrounds)
 */
export default function Logo({ size = 40, radius = 10, glow = false }) {
  const [failed, setFailed] = useState(false);

  const glowShadow = glow
    ? "0 0 0 1px rgba(255,255,255,0.07), 0 8px 32px rgba(30,78,216,0.6), 0 0 80px rgba(59,130,246,0.25), 0 2px 8px rgba(0,0,0,0.4)"
    : "0 4px 14px rgba(30,78,216,0.4)";

  if (failed) {
    // Fallback: MZ gradient emblem
    return (
      <div
        style={{
          width: size,
          height: size,
          background: "linear-gradient(135deg, #1E4ED8, #3B82F6)",
          borderRadius: radius,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          boxShadow: glowShadow,
        }}
      >
        <svg width={size * 0.52} height={size * 0.52} viewBox="0 0 20 20" fill="none">
          <path d="M10 2L3 7v6l7 5 7-5V7L10 2z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M10 2v11M3 7l7 4 7-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        background: "#ffffff",
        borderRadius: radius,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        overflow: "hidden",
        padding: size * 0.06,
        boxShadow: glowShadow,
      }}
    >
      <img
        src="/logo.png"
        alt="ADNOC Schools"
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
