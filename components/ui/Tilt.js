"use client";

import { useRef, useState } from "react";

/**
 * 3D tilt wrapper — the card rotates toward the cursor with a moving
 * light glare, giving each course card real depth.
 */
export default function Tilt({ children, glowColor = "rgba(30,78,216,0.35)", max = 7, style = {} }) {
  const ref = useRef(null);
  const [transform, setTransform] = useState("perspective(900px) rotateX(0deg) rotateY(0deg)");
  const [glare, setGlare] = useState({ x: 50, y: 50, o: 0 });
  const [hovered, setHovered] = useState(false);

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;   // 0 → 1
    const py = (e.clientY - r.top) / r.height;
    const rx = (0.5 - py) * max * 2;             // rotateX
    const ry = (px - 0.5) * max * 2;             // rotateY
    setTransform(`perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(6px)`);
    setGlare({ x: px * 100, y: py * 100, o: 0.14 });
  };

  const onLeave = () => {
    setTransform("perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)");
    setGlare({ x: 50, y: 50, o: 0 });
    setHovered(false);
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={onLeave}
      style={{
        transform,
        transformStyle: "preserve-3d",
        transition: hovered ? "box-shadow 0.25s ease" : "transform 0.5s cubic-bezier(0.16,1,0.3,1), box-shadow 0.3s ease",
        willChange: "transform",
        position: "relative",
        borderRadius: 14,
        boxShadow: hovered
          ? `0 22px 48px rgba(11,31,58,0.16), 0 0 0 1.5px ${glowColor}`
          : "0 1px 3px rgba(11,31,58,0.06)",
        ...style,
      }}
    >
      {children}
      {/* Moving glare */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 14,
          pointerEvents: "none",
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,${glare.o}) 0%, transparent 55%)`,
          transition: "opacity 0.2s ease",
          zIndex: 3,
        }}
      />
    </div>
  );
}
