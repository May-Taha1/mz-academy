"use client";

import { useRef, useState } from "react";
import { CATEGORY_META } from "@/lib/i18n";
import { iconForSlug } from "@/components/ui/categoryIcons";

/**
 * A frosted-glass 3D floating icon for a category.
 *
 * The tile is translucent glass tinted in the category colour, with a
 * specular highlight, an inner rim of light and a coloured shadow cast
 * beneath it. The glyph sits forward in 3D space so it parallaxes
 * against the tile as the pane tilts toward the cursor.
 */
export default function GlassIcon3D({
  slug,
  size = 76,
  interactive = true,
  float = true,
  className = "",
}) {
  const meta = CATEGORY_META[slug] || CATEGORY_META["ai-technology"];
  const icon = iconForSlug(slug);
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const onMove = (e) => {
    if (!interactive || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: -py * 26, y: px * 30 });
  };

  const reset = () => { setHovered(false); setTilt({ x: 0, y: 0 }); };

  const radius = size * 0.28;

  return (
    <div
      ref={ref}
      className={className}
      onMouseMove={onMove}
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && reset()}
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        position: "relative",
        perspective: size * 5,
        animation: float ? "floatSoft 5.4s ease-in-out infinite" : "none",
      }}
    >
      {/* Coloured light pooling behind the tile */}
      <div
        style={{
          position: "absolute",
          inset: "-24%",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${meta.glow} 0%, transparent 68%)`,
          filter: "blur(12px)",
          opacity: hovered ? 1 : 0.62,
          transition: "opacity var(--duration-fast) var(--ease-out)",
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
          transition: hovered
            ? "transform var(--duration-micro) var(--ease-out)"
            : "transform 0.62s var(--ease-smooth-out)",
        }}
      >
        {/* Cast shadow on the surface below */}
        <div
          style={{
            position: "absolute",
            left: "12%",
            right: "12%",
            bottom: "-14%",
            height: "26%",
            borderRadius: "50%",
            background: meta.color,
            opacity: hovered ? 0.36 : 0.24,
            filter: "blur(11px)",
            transform: "translateZ(-26px)",
            transition: "opacity var(--duration-fast) var(--ease-out)",
            pointerEvents: "none",
          }}
        />

        {/* The glass tile */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: radius,
            transformStyle: "preserve-3d",
            background: `linear-gradient(148deg, ${meta.color}D9 0%, ${meta.color}9E 44%, ${meta.shade}C4 100%)`,
            backdropFilter: "blur(8px) saturate(150%)",
            WebkitBackdropFilter: "blur(8px) saturate(150%)",
            border: `1px solid ${meta.color}`,
            boxShadow: [
              `inset 0 ${size * 0.02}px 0 rgba(255,255,255,0.55)`,
              `inset 0 -${size * 0.02}px ${size * 0.06}px ${meta.shade}A6`,
              `inset ${size * 0.02}px 0 ${size * 0.08}px rgba(255,255,255,0.16)`,
              `0 ${size * 0.14}px ${size * 0.30}px ${meta.color}59`,
            ].join(", "),
            overflow: "hidden",
          }}
        >
          {/* Specular sheen across the upper-left */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                `radial-gradient(125% 88% at 16% 4%, rgba(255,255,255,0.52) 0%, rgba(255,255,255,0.14) 34%, transparent 62%)`,
              pointerEvents: "none",
            }}
          />
          {/* Lower bounce light */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(85% 60% at 88% 100%, rgba(255,255,255,0.18) 0%, transparent 58%)`,
              pointerEvents: "none",
            }}
          />
        </div>

        {/* Glyph floating forward of the tile face */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `translateZ(${size * 0.20}px)`,
            transformStyle: "preserve-3d",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: "54%",
              height: "54%",
              color: "#FFFFFF",
              filter: `drop-shadow(0 ${size * 0.035}px ${size * 0.06}px ${meta.shade}CC)`,
            }}
          >
            {icon}
          </div>
        </div>
      </div>
    </div>
  );
}
