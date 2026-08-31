"use client";

import { useEffect, useState } from "react";

/**
 * A 3D "tech lattice" that surrounds the academy logo on the intro page:
 * a rotating wireframe cube, a counter-rotating data ring, a sweeping
 * scan line and drifting circuit chips. The whole rig tilts toward the
 * cursor. Deliberately geometric/digital rather than orbital.
 */
export default function Hero3D({ size = 300, children }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e) => {
      const px = e.clientX / window.innerWidth - 0.5;
      const py = e.clientY / window.innerHeight - 0.5;
      setTilt({ x: -py * 14, y: px * 20 });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const cube = size * 0.62;      // wireframe cube edge
  const half = cube / 2;
  const ring = size * 0.92;      // flat data ring

  const EDGE = "rgba(59,130,246,0.42)";
  const EDGE_SOFT = "rgba(59,130,246,0.16)";

  /* Wireframe cube faces — transparent with glowing borders */
  const faces = [
    `translateZ(${half}px)`,
    `rotateY(180deg) translateZ(${half}px)`,
    `rotateY(90deg) translateZ(${half}px)`,
    `rotateY(-90deg) translateZ(${half}px)`,
    `rotateX(90deg) translateZ(${half}px)`,
    `rotateX(-90deg) translateZ(${half}px)`,
  ];

  /* Corner nodes on the front and back planes */
  const corners = [
    { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 },
  ];

  /* Drifting circuit chips */
  const chips = [
    { x: -size * 0.44, y: -size * 0.30, s: 15, z: 60,  d: "0s",   o: 0.9 },
    { x:  size * 0.42, y: -size * 0.16, s: 11, z: 34,  d: "1.1s", o: 0.75 },
    { x: -size * 0.36, y:  size * 0.33, s: 9,  z: 48,  d: "2.2s", o: 0.7 },
    { x:  size * 0.38, y:  size * 0.34, s: 13, z: 20,  d: "0.6s", o: 0.8 },
  ];

  return (
    <div
      style={{
        width: size,
        height: size,
        position: "relative",
        perspective: 1200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: "transform 0.5s cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        {/* ── Flat data ring (horizontal plane, counter-rotating) ── */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: ring,
            height: ring,
            marginTop: -ring / 2,
            marginLeft: -ring / 2,
            transformStyle: "preserve-3d",
            animation: "techSpinRev 26s linear infinite",
          }}
        >
          {/* Segmented ring: dashes read as data, not an orbit */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: `1px dashed ${EDGE_SOFT}`,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: ring * 0.14,
              borderRadius: "50%",
              border: `1px solid rgba(30,78,216,0.20)`,
            }}
          />
          {/* Tick marks around the ring */}
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                width: 1.5,
                height: ring * 0.055,
                marginLeft: -0.75,
                background: "rgba(59,130,246,0.5)",
                transformOrigin: `50% ${ring / 2}px`,
                transform: `rotate(${i * 30}deg) translateY(-${ring / 2}px)`,
              }}
            />
          ))}
        </div>

        {/* ── Wireframe cube ─────────────────────────────────── */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: cube,
            height: cube,
            marginTop: -half,
            marginLeft: -half,
            transformStyle: "preserve-3d",
            animation: "techSpin 22s linear infinite",
          }}
        >
          {faces.map((t, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                inset: 0,
                transform: t,
                border: `1px solid ${i < 2 ? EDGE : EDGE_SOFT}`,
                borderRadius: 4,
                background:
                  i < 2
                    ? "linear-gradient(135deg, rgba(30,78,216,0.05), rgba(59,130,246,0.02))"
                    : "transparent",
                boxShadow: i < 2 ? `0 0 26px ${EDGE_SOFT} inset` : "none",
              }}
            >
              {/* Corner nodes on the two main faces */}
              {i < 2 && corners.map((c, ci) => (
                <span
                  key={ci}
                  style={{
                    position: "absolute",
                    left: `calc(${c.x * 100}% - 3px)`,
                    top: `calc(${c.y * 100}% - 3px)`,
                    width: 6,
                    height: 6,
                    borderRadius: 1.5,
                    background: "#3B82F6",
                    boxShadow: "0 0 10px #3B82F6",
                  }}
                />
              ))}
            </div>
          ))}
        </div>

        {/* ── Outer square frame, slow reverse spin ──────────── */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: size * 0.84,
            height: size * 0.84,
            marginTop: -size * 0.42,
            marginLeft: -size * 0.42,
            border: `1px solid rgba(147,197,253,0.16)`,
            borderRadius: 10,
            transformStyle: "preserve-3d",
            animation: "techSpinSlow 34s linear infinite",
          }}
        />

        {/* ── Sweeping scan line ─────────────────────────────── */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: size * 0.7,
            height: 1,
            marginLeft: -size * 0.35,
            background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.75), transparent)",
            animation: "scanSweep 4.5s ease-in-out infinite",
            transform: "translateZ(70px)",
            pointerEvents: "none",
          }}
        />

        {/* ── Drifting circuit chips ─────────────────────────── */}
        {chips.map((c, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: c.s,
              height: c.s,
              marginTop: -c.s / 2,
              marginLeft: -c.s / 2,
              transform: `translate3d(${c.x}px, ${c.y}px, ${c.z}px)`,
              transformStyle: "preserve-3d",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 3,
                border: "1px solid rgba(59,130,246,0.55)",
                background: "rgba(30,78,216,0.14)",
                boxShadow: "0 0 12px rgba(59,130,246,0.35)",
                opacity: c.o,
                animation: `chipDrift 6s ease-in-out ${c.d} infinite`,
              }}
            />
          </div>
        ))}

        {/* ── Centre content (the logo) ──────────────────────── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: "translateZ(52px)",
            transformStyle: "preserve-3d",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
