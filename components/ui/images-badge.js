"use client";

import { useState } from "react";

/**
 * ImagesBadge — a pill badge with a folder that fans its contents out on hover.
 *
 * Accepts either `images` (array of URLs) or `nodes` (array of JSX tiles), so
 * it works with real cover art or with generated tiles.
 *
 *   <ImagesBadge
 *     text="14+ courses across 6 categories"
 *     images={["/a.png", "/b.png", "/c.png"]}
 *     folderSize={{ width: 48, height: 36 }}
 *     teaserImageSize={{ width: 40, height: 28 }}
 *     hoverImageSize={{ width: 140, height: 108 }}
 *     hoverTranslateY={-110}
 *     hoverSpread={50}
 *   />
 */
export function ImagesBadge({
  text,
  images = [],
  nodes = null,
  folderSize = { width: 48, height: 36 },
  teaserImageSize = { width: 40, height: 28 },
  hoverImageSize = { width: 140, height: 108 },
  hoverTranslateY = -110,
  hoverSpread = 50,
  /* Shifts the opened fan sideways so it can be centred on the whole pill
     rather than on the folder, which sits at the pill's leading edge. */
  hoverOffsetX = 0,
  accent = "#3B82F6",
  onClick,
}) {
  const [open, setOpen] = useState(false);

  const items = nodes && nodes.length ? nodes : images;
  const count = items.length;
  const mid = (count - 1) / 2;

  const folderBody = folderSize.height * 0.78;

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      className="glass-chip"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        padding: "9px 20px 9px 12px",
        borderRadius: 999,
        cursor: onClick ? "pointer" : "default",
        fontFamily: "inherit",
        color: "#E2E8F0",
        // Room for the fanned images to escape the pill
        position: "relative",
      }}
    >
      {/* ── Folder ─────────────────────────────────────────── */}
      <span
        style={{
          position: "relative",
          width: folderSize.width,
          height: folderSize.height,
          flexShrink: 0,
          display: "block",
        }}
      >
        {/* Back panel (with tab) */}
        <span
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 6,
            background: `linear-gradient(160deg, ${accent}5C, ${accent}30)`,
            border: `1px solid ${accent}66`,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22)",
          }}
        >
          <span
            style={{
              position: "absolute",
              top: -5,
              left: 5,
              width: "44%",
              height: 7,
              borderRadius: "3px 3px 0 0",
              background: `linear-gradient(160deg, ${accent}7A, ${accent}45)`,
              borderTop: `1px solid ${accent}70`,
            }}
          />
        </span>

        {/* Items — tucked in at rest, fanned out on hover */}
        {items.map((item, i) => {
          const offset = i - mid;
          const w = open ? hoverImageSize.width : teaserImageSize.width;
          const h = open ? hoverImageSize.height : teaserImageSize.height;
          const x = open ? offset * hoverSpread + hoverOffsetX : offset * 4;
          const y = open ? hoverTranslateY : -folderSize.height * 0.2;
          const rot = open ? offset * 7 : offset * 3;

          return (
            <span
              key={i}
              style={{
                position: "absolute",
                left: "50%",
                bottom: folderSize.height * 0.18,
                width: w,
                height: h,
                marginLeft: -w / 2,
                borderRadius: open ? 10 : 4,
                overflow: "hidden",
                background: "#0B1F3A",
                border: "1px solid rgba(255,255,255,0.22)",
                boxShadow: open
                  ? "0 22px 44px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.28)"
                  : "0 4px 10px rgba(0,0,0,0.4)",
                transform: `translate(${x}px, ${y}px) rotate(${rot}deg)`,
                transformOrigin: "bottom center",
                transition: [
                  "transform 0.55s var(--ease-smooth-out)",
                  "width 0.55s var(--ease-smooth-out)",
                  "height 0.55s var(--ease-smooth-out)",
                  "border-radius 0.4s var(--ease-out)",
                  "box-shadow 0.4s var(--ease-out)",
                  "margin-left 0.55s var(--ease-smooth-out)",
                ].join(", "),
                transitionDelay: `${(open ? i : count - 1 - i) * 45}ms`,
                zIndex: 2 + i,
                pointerEvents: "none",
                display: "block",
              }}
            >
              {typeof item === "string" ? (
                <img
                  src={item}
                  alt=""
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              ) : (
                item
              )}
            </span>
          );
        })}

        {/* Front panel — sits over the items so they read as inside */}
        <span
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: folderBody,
            borderRadius: "3px 3px 6px 6px",
            background: `linear-gradient(165deg, ${accent}A6, ${accent}5E)`,
            border: `1px solid ${accent}8A`,
            borderTopColor: `${accent}B5`,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.34), 0 4px 12px rgba(0,0,0,0.34)",
            zIndex: 20,
            transform: open ? "rotateX(-16deg)" : "rotateX(0deg)",
            transformOrigin: "bottom center",
            transition: "transform 0.5s var(--ease-smooth-out)",
          }}
        />
      </span>

      {/* ── Label ──────────────────────────────────────────── */}
      <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: "0.01em", whiteSpace: "nowrap" }}>
        {text}
      </span>
    </button>
  );
}

export default ImagesBadge;
