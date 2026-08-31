"use client";

import { useRef, useState } from "react";
import { CATEGORY_META } from "@/lib/i18n";

/* ── Category icons (drawn on the cube faces) ───────────────── */
const ICONS = {
  chip: (
    <svg width="60%" height="60%" viewBox="0 0 24 24" fill="none">
      <rect x="7" y="7" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <rect x="10.5" y="10.5" width="3" height="3" rx="0.5" fill="currentColor" />
      <path d="M10 7V4M14 7V4M10 20v-3M14 20v-3M7 10H4M7 14H4M20 10h-3M20 14h-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  /* UAE flag — red hoist band with green / white / black stripes */
  flag: (
    <svg width="66%" height="66%" viewBox="0 0 24 24" fill="none">
      <path d="M4.6 3.2v17.6" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
      <g>
        <rect x="5.4" y="4.2" width="4" height="8" fill="#CE1126" />
        <rect x="9.4" y="4.2" width="12" height="2.667" fill="#00732F" />
        <rect x="9.4" y="6.867" width="12" height="2.667" fill="#FFFFFF" />
        <rect x="9.4" y="9.533" width="12" height="2.667" fill="#000000" />
        <rect x="5.4" y="4.2" width="16" height="8" fill="none" stroke="#ffffff" strokeWidth="0.7" />
      </g>
    </svg>
  ),
  star: (
    <svg width="60%" height="60%" viewBox="0 0 24 24" fill="none">
      <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8L12 3.5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  ),
  heart: (
    <svg width="60%" height="60%" viewBox="0 0 24 24" fill="none">
      <path d="M12 20s-7-4.5-7-9.3A4 4 0 0112 8.8 4 4 0 0119 10.7c0 4.8-7 9.3-7 9.3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  ),
  book: (
    <svg width="60%" height="60%" viewBox="0 0 24 24" fill="none">
      <path d="M4 5.5A1.5 1.5 0 015.5 4H10a2 2 0 012 2v13a2 2 0 00-2-1.5H5.5A1.5 1.5 0 014 16V5.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M20 5.5A1.5 1.5 0 0018.5 4H14a2 2 0 00-2 2v13a2 2 0 012-1.5h4.5A1.5 1.5 0 0020 16V5.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),
  shield: (
    <svg width="60%" height="60%" viewBox="0 0 24 24" fill="none">
      <path d="M12 3l7 2.6v5.2c0 4.3-3 7.6-7 9.2-4-1.6-7-4.9-7-9.2V5.6L12 3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 8.5v5M9.5 11h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
};

const ICON_BY_SLUG = {
  "ai-technology": "chip",
  "national-identity": "flag",
  "leadership": "star",
  "pastoral-care": "heart",
  "teaching-learning": "book",
  "health-safety": "shield",
};

/**
 * A true 3D cube (CSS transform-style: preserve-3d) that spins slowly,
 * tilts toward the cursor, and glows in its category colour.
 */
export default function Category3D({ slug, size = 84, spin = true, interactive = true, float = false }) {
  const meta = CATEGORY_META[slug] || CATEGORY_META["ai-technology"];
  const icon = ICONS[ICON_BY_SLUG[slug]] || ICONS.chip;
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ x: -18, y: 0 });
  const [hovered, setHovered] = useState(false);

  const half = size / 2;

  const onMove = (e) => {
    if (!interactive || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: -18 - py * 30, y: px * 40 });
  };

  const faceBase = {
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: `1px solid ${meta.color}`,
    borderRadius: size * 0.14,
    backfaceVisibility: "hidden",
  };

  const faces = [
    { t: `translateZ(${half}px)`,                     bg: meta.color,  op: 0.92, showIcon: true },
    { t: `rotateY(180deg) translateZ(${half}px)`,     bg: meta.shade,  op: 0.92, showIcon: true },
    { t: `rotateY(90deg) translateZ(${half}px)`,      bg: meta.shade,  op: 0.78, showIcon: false },
    { t: `rotateY(-90deg) translateZ(${half}px)`,     bg: meta.shade,  op: 0.78, showIcon: false },
    { t: `rotateX(90deg) translateZ(${half}px)`,      bg: meta.color,  op: 0.68, showIcon: false },
    { t: `rotateX(-90deg) translateZ(${half}px)`,     bg: meta.shade,  op: 0.68, showIcon: false },
  ];

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => { if (interactive) { setHovered(false); setTilt({ x: -18, y: 0 }); } }}
      style={{
        width: size,
        height: size,
        perspective: size * 4,
        flexShrink: 0,
        position: "relative",
        animation: float ? "floatSoft 5s ease-in-out infinite" : "none",
      }}
    >
      {/* Glow pad underneath */}
      <div
        style={{
          position: "absolute",
          inset: "-25%",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${meta.glow} 0%, transparent 68%)`,
          filter: "blur(10px)",
          opacity: hovered ? 1 : 0.6,
          transition: "opacity 0.35s ease",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: hovered ? "transform 0.12s ease-out" : "transform 0.8s cubic-bezier(0.16,1,0.3,1)",
          animation: spin && !hovered ? "cubeSpin 14s linear infinite" : "none",
        }}
      >
        {faces.map((f, i) => (
          <div
            key={i}
            style={{
              ...faceBase,
              transform: f.t,
              background: `linear-gradient(135deg, ${f.bg}, ${meta.shade})`,
              opacity: f.op,
              color: "#ffffff",
              boxShadow: `inset 0 0 ${size * 0.3}px rgba(255,255,255,0.16)`,
            }}
          >
            {f.showIcon && icon}
          </div>
        ))}
      </div>
    </div>
  );
}
