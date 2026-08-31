"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, extend, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial, shaderMaterial } from "@react-three/drei";
import * as THREE from "three";

/* ════════════════════════════════════════════════════════════
   Palettes — stained-glass tints. "Academy" is the house palette
   and stays aligned with the platform's navy/blue identity.
   ════════════════════════════════════════════════════════════ */
export const PALETTES = {
  academy:  { name: "Academy",  colors: ["#1E4ED8", "#22D3EE", "#6366F1", "#3B82F6", "#A78BFA", "#38BDF8"] },
  cathedral:{ name: "Cathedral",colors: ["#1E4ED8", "#7C3AED", "#DB2777", "#F59E0B", "#059669", "#0891B2"] },
  desert:   { name: "Desert",   colors: ["#D97706", "#F59E0B", "#FBBF24", "#EA580C", "#B45309", "#FCD34D"] },
  aurora:   { name: "Aurora",   colors: ["#059669", "#0891B2", "#3B82F6", "#34D399", "#22D3EE", "#6366F1"] },
};

/* ════════════════════════════════════════════════════════════
   Caustics floor — procedural, animated, no external textures.
   The classic iterated-distortion caustic field, tinted by the
   palette and pooled under the glass with a radial falloff.
   ════════════════════════════════════════════════════════════ */
const CausticsMaterial = shaderMaterial(
  {
    uTime: 0,
    uSpeed: 0.42,
    uScale: 3.1,
    uIntensity: 1.0,
    uDispersion: 0.55,
    uColorA: new THREE.Color("#1E4ED8"),
    uColorB: new THREE.Color("#3B82F6"),
    uColorC: new THREE.Color("#93C5FD"),
  },
  /* vertex */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  /* fragment */ `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime, uSpeed, uScale, uIntensity, uDispersion;
    uniform vec3 uColorA, uColorB, uColorC;

    // Iterated distortion field -> web-like caustic filaments
    float caustic(vec2 uv, float t, float warp) {
      vec2 p = mod(uv * uScale, 6.28318) - 250.0;
      vec2 i = p;
      float c = 1.0;
      const float inten = 0.0045;
      for (int n = 0; n < 5; n++) {
        float tt = t * (1.0 - (3.5 / float(n + 1)));
        i = p + vec2(
          cos(tt - i.x + warp) + sin(tt + i.y),
          sin(tt - i.y - warp) + cos(tt + i.x)
        );
        c += 1.0 / length(vec2(
          p.x / (sin(i.x + tt) / inten),
          p.y / (cos(i.y + tt) / inten)
        ));
      }
      c /= 5.0;
      c = 1.17 - pow(c, 1.4);
      return clamp(pow(abs(c), 7.0), 0.0, 1.4);
    }

    void main() {
      float t = uTime * uSpeed;

      // Sampling the field at three slightly offset warps splits the
      // filaments into RGB — this is the dispersion of the glass.
      float d = uDispersion * 0.55;
      float r = caustic(vUv, t, -d);
      float g = caustic(vUv, t,  0.0);
      float b = caustic(vUv, t,  d);

      vec3 col = uColorA * r + uColorB * g + uColorC * b;
      col += vec3(r, g, b) * 0.30;   // specular whites in the brightest filaments

      // Pool the light under the glass and fade fully to zero before the
      // geometry's edge, so the disc never reveals its own silhouette.
      float dist = distance(vUv, vec2(0.5));
      float falloff = smoothstep(0.48, 0.04, dist);
      falloff *= falloff;

      float alpha = clamp((r + g + b) / 3.0, 0.0, 1.0) * falloff * uIntensity;
      gl_FragColor = vec4(col * uIntensity, alpha);
      #include <colorspace_fragment>
    }
  `
);
extend({ CausticsMaterial });

/* ════════════════════════════════════════════════════════════
   Backlight — stained glass only reads as glass when light comes
   through it. This is the "window" the panes are set into: real
   scene geometry, so the transmission buffer actually samples it.
   ════════════════════════════════════════════════════════════ */
const BacklightMaterial = shaderMaterial(
  {
    uTime: 0,
    uIntensity: 1.0,
    uColorA: new THREE.Color("#1E4ED8"),
    uColorB: new THREE.Color("#3B82F6"),
    uColorC: new THREE.Color("#93C5FD"),
  },
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime, uIntensity;
    uniform vec3 uColorA, uColorB, uColorC;

    void main() {
      vec2 p = vUv - 0.5;
      float d = length(p);
      float a = atan(p.y, p.x);

      // Slow chromatic drift around the disc, like sun moving behind glass
      float sweep = 0.5 + 0.5 * sin(a * 2.0 + uTime * 0.35);
      float sweep2 = 0.5 + 0.5 * cos(a * 3.0 - uTime * 0.22);

      vec3 col = mix(uColorA, uColorB, sweep);
      col = mix(col, uColorC, sweep2 * 0.55);
      col += vec3(0.55) * smoothstep(0.34, 0.0, d);   // hot core

      float falloff = smoothstep(0.5, 0.02, d);
      falloff *= falloff;
      gl_FragColor = vec4(col * uIntensity, falloff);
      #include <colorspace_fragment>
    }
  `
);
extend({ BacklightMaterial });

function Backlight({ settings }) {
  const ref = useRef();
  const palette = PALETTES[settings.palette].colors;
  useFrame((s, delta) => { if (ref.current) ref.current.uTime += delta; });

  return (
    // Kept small enough that its faded edge lands well inside the canvas —
    // an additive disc wider than the viewport clips into a hard rectangle.
    <mesh position={[0, 0, -2.6]}>
      <circleGeometry args={[3.3, 64]} />
      <backlightMaterial
        ref={ref}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uIntensity={settings.backlight}
        uColorA={new THREE.Color(palette[0])}
        uColorB={new THREE.Color(palette[1])}
        uColorC={new THREE.Color(palette[2])}
      />
    </mesh>
  );
}

function CausticsFloor({ settings, reduced }) {
  const ref = useRef();
  const palette = PALETTES[settings.palette].colors;

  useFrame((state, delta) => {
    if (ref.current) ref.current.uTime += reduced ? delta * 0.12 : delta;
  });

  return (
    // A disc, not a plane — a rectangle would show hard edges over the page.
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.95, 0]}>
      <circleGeometry args={[3.4, 64]} />
      <causticsMaterial
        ref={ref}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uSpeed={settings.drift}
        uIntensity={settings.causticIntensity}
        uDispersion={settings.dispersion}
        uColorA={new THREE.Color(palette[0])}
        uColorB={new THREE.Color(palette[1])}
        uColorC={new THREE.Color(palette[2])}
      />
    </mesh>
  );
}

/* ════════════════════════════════════════════════════════════
   The stained-glass structure — a rose window: a faceted outer
   ring, radial petals in the palette, and a central lens.
   ════════════════════════════════════════════════════════════ */
function StainedGlass({ settings, reduced }) {
  const group = useRef();
  const target = useRef({ x: 0, y: 0 });
  const { size } = useThree();

  useEffect(() => {
    const onMove = (e) => {
      target.current.y = (e.clientX / window.innerWidth - 0.5) * 0.9;
      target.current.x = (e.clientY / window.innerHeight - 0.5) * 0.55;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [size]);

  useFrame((state, delta) => {
    if (!group.current) return;
    // Continuous drift plus damped pointer-follow: the structure is always
    // moving toward the cursor and can be redirected at any instant.
    const spin = reduced ? 0.02 : settings.autoSpin;
    group.current.rotation.z += delta * spin;

    const k = 1 - Math.pow(0.0015, delta); // frame-rate independent damping
    group.current.rotation.x += (target.current.x - group.current.rotation.x) * k;
    group.current.rotation.y += (target.current.y - group.current.rotation.y) * k;
  });

  /* Shards are placed on the golden angle with deterministic jitter in
     position, rotation, depth and scale. Even spacing reads as a wheel;
     this reads as broken glass caught in light. */
  const shards = useMemo(() => {
    const colors = PALETTES[settings.palette].colors;
    const n = settings.shards;
    const jit = (i, k) => ((((i + 1) * k) % 17) / 17) - 0.5;

    return Array.from({ length: n }, (_, i) => {
      const a = i * 2.399963;                       // golden angle
      // Kept inside the backlight disc — a pane with no light behind it
      // renders as opaque black, which kills the illusion instantly.
      const rad = 0.94 + (((i * 37) % 11) / 11) * 0.56;
      return {
        key: i,
        color: colors[i % colors.length],
        position: [
          Math.cos(a) * rad + jit(i, 7) * 0.22,
          Math.sin(a) * rad + jit(i, 13) * 0.22,
          jit(i, 5) * 0.55,
        ],
        rotation: [jit(i, 3) * 1.5, jit(i, 11) * 1.5, a + jit(i, 19) * 0.9],
        scale: [
          0.82 + jit(i, 23) * 0.55,
          0.82 + jit(i, 29) * 0.55,
          0.17 + Math.abs(jit(i, 31)) * 0.16,       // flattened = a pane, not a rock
        ],
      };
    });
  }, [settings.shards, settings.palette]);

  const glass = {
    samples: settings.quality,
    resolution: 256,
    transmission: 1,
    roughness: settings.roughness,
    thickness: settings.thickness,
    ior: settings.ior,
    chromaticAberration: settings.chromaticAberration,
    anisotropicBlur: settings.anisotropy,
    distortion: settings.distortion,
    distortionScale: 0.35,
    temporalDistortion: reduced ? 0 : 0.12,
    clearcoat: 1,
    // Long attenuation keeps the glass luminous instead of muddying to black.
    // No `background` override — the procedural environment lights it.
    attenuationDistance: 6.5,
  };

  return (
    <group ref={group}>
      {/* Irregular coloured panes — faceted so every edge splits the light.
          No ring, no spokes, no core: nothing that reads as a machine. */}
      {shards.map((s) => (
        <mesh key={s.key} position={s.position} rotation={s.rotation} scale={s.scale}>
          <icosahedronGeometry args={[0.82, 0]} />
          <MeshTransmissionMaterial {...glass} color={s.color} attenuationColor={s.color} />
        </mesh>
      ))}
    </group>
  );
}

/* ── Procedural lighting: no external HDR files ─────────────── */
function Lighting({ settings }) {
  const sun = useRef();
  const { sunAngle, sunHeight } = settings;

  useFrame(() => {
    if (!sun.current) return;
    const a = (sunAngle * Math.PI) / 180;
    sun.current.position.set(Math.cos(a) * 5.5, sunHeight, Math.sin(a) * 5.5);
  });

  return (
    <>
      {/* Soft and even: hot key lights blow the facets out to flat white */}
      <ambientLight intensity={1.8} />
      <directionalLight ref={sun} intensity={1.5} color="#EAF2FF" />
      <Environment resolution={256}>
        <Lightformer form="rect"   intensity={2.6} position={[0, 5, -2]}   scale={[10, 5, 1]} color="#DCEBFF" />
        <Lightformer form="circle" intensity={2.4} position={[-4, 1.5, 3]} scale={5}          color="#7DB2FF" />
        <Lightformer form="circle" intensity={2.0} position={[4, -1, 3]}   scale={4.5}        color="#A5C8FF" />
        <Lightformer form="rect"   intensity={2.2} position={[0, -4, 2]}   scale={[9, 3, 1]}  color="#3B82F6" />
        <Lightformer form="rect"   intensity={1.8} position={[-5, 0, -3]}  scale={[4, 8, 1]}  color="#1E4ED8" />
      </Environment>
    </>
  );
}

/* ════════════════════════════════════════════════════════════
   Tuning panel — hidden in production. Append ?tune=1 to the URL
   to dial the look in; teachers never see it.
   ════════════════════════════════════════════════════════════ */
function TuningPanel({ settings, set, onClose }) {
  const Row = ({ label, k, min, max, step = 0.01 }) => (
    <label style={{ display: "block", marginBottom: 11 }}>
      <span style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "#93C5FD", marginBottom: 4, letterSpacing: "0.04em" }}>
        <span>{label}</span>
        <span style={{ color: "#E2E8F0", fontVariantNumeric: "tabular-nums" }}>
          {typeof settings[k] === "number" ? settings[k].toFixed(2) : settings[k]}
        </span>
      </span>
      <input
        type="range" min={min} max={max} step={step} value={settings[k]}
        onChange={(e) => set(k, parseFloat(e.target.value))}
        style={{ width: "100%", accentColor: "#3B82F6", height: 3 }}
      />
    </label>
  );

  return (
    <div
      className="glass-panel"
      style={{
        position: "absolute", top: 16, insetInlineEnd: 16, zIndex: 40,
        width: 244, padding: "16px 18px", borderRadius: 16,
        maxHeight: "80vh", overflowY: "auto", textAlign: "start",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#fff" }}>
          Glass Tuning
        </span>
        <button onClick={onClose} style={{ background: "transparent", border: "none", color: "#93C5FD", cursor: "pointer", fontSize: 15, lineHeight: 1 }}>✕</button>
      </div>

      <Row label="Sun angle"     k="sunAngle"  min={0}    max={360} step={1} />
      <Row label="Sun height"    k="sunHeight" min={-4}   max={7}   step={0.1} />
      <Row label="Thickness"     k="thickness" min={0.1}  max={3}   />
      <Row label="Refraction"    k="ior"       min={1}    max={2.4} />
      <Row label="Aberration"    k="chromaticAberration" min={0} max={1.2} />
      <Row label="Dispersion"    k="dispersion" min={0}   max={1.6} />
      <Row label="Distortion"    k="distortion" min={0}   max={1.2} />
      <Row label="Roughness"     k="roughness" min={0}    max={0.6} />
      <Row label="Backlight"     k="backlight" min={0}    max={3}   />
      <Row label="Caustics"      k="causticIntensity" min={0} max={2.4} />
      <Row label="Drift"         k="drift"     min={0}    max={1.6} />
      <Row label="Auto spin"     k="autoSpin"  min={0}    max={0.6} />
      <Row label="Shards"        k="shards"    min={3}    max={16}  step={1} />

      <div style={{ marginTop: 14 }}>
        <div style={{ fontSize: 10.5, color: "#93C5FD", marginBottom: 7, letterSpacing: "0.04em" }}>Palette</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {Object.entries(PALETTES).map(([key, p]) => (
            <button
              key={key}
              onClick={() => set("palette", key)}
              style={{
                display: "flex", gap: 3, padding: "5px 7px", borderRadius: 8, cursor: "pointer",
                background: settings.palette === key ? "rgba(59,130,246,0.28)" : "rgba(255,255,255,0.05)",
                border: `1px solid ${settings.palette === key ? "#3B82F6" : "rgba(255,255,255,0.12)"}`,
              }}
              title={p.name}
            >
              {p.colors.slice(0, 3).map((c) => (
                <span key={c} style={{ width: 9, height: 9, borderRadius: 2, background: c, display: "block" }} />
              ))}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => navigator.clipboard?.writeText(JSON.stringify(settings, null, 2))}
        style={{
          marginTop: 14, width: "100%", padding: "7px", borderRadius: 8, cursor: "pointer",
          background: "rgba(59,130,246,0.2)", border: "1px solid rgba(59,130,246,0.45)",
          color: "#DBEAFE", fontSize: 11, fontWeight: 600, fontFamily: "inherit",
        }}
      >
        Copy settings JSON
      </button>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   GlassHero — the canvas sits behind whatever is passed as
   children, so the ADNOC Schools logo stays a plain <img>
   rendered on top and is never touched by the 3D scene.
   ════════════════════════════════════════════════════════════ */
const DEFAULTS = {
  sunAngle: 46,
  sunHeight: 3.4,
  thickness: 0.85,
  ior: 1.62,
  chromaticAberration: 0.42,
  dispersion: 0.62,
  distortion: 0.28,
  roughness: 0.06,
  causticIntensity: 1.6,
  drift: 0.42,
  autoSpin: 0.085,
  shards: 9,
  backlight: 1.55,
  palette: "academy",
  quality: 6,
};

export default function GlassHero({ size = 460, children, className = "" }) {
  const [settings, setSettings] = useState(DEFAULTS);
  const [tuning, setTuning] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [box, setBox] = useState(size);

  const set = (k, v) => setSettings((s) => ({ ...s, [k]: v }));

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener?.("change", apply);
    // Tuning panel is opt-in via ?tune=1 so it never ships to teachers
    setTuning(new URLSearchParams(window.location.search).has("tune"));

    // The canvas is inset -18%, so the drawn area is ~1.36x the box. Keep the
    // whole thing inside the viewport or the glass gets cropped on phones.
    const fit = () => {
      const maxBox = Math.min(window.innerWidth * 0.92, window.innerHeight * 0.48) / 1.36;
      setBox(Math.max(190, Math.min(size, maxBox)));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => {
      mq.removeEventListener?.("change", apply);
      window.removeEventListener("resize", fit);
    };
  }, [size]);

  return (
    <div
      className={className}
      style={{ position: "relative", width: box, height: box, maxWidth: "100%" }}
    >
      {/* 3D scene — pointer-transparent so the page still scrolls and clicks */}
      <div style={{ position: "absolute", inset: "-18%", pointerEvents: "none" }}>
        <Canvas
          dpr={[1, 1.6]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ position: [0, 0, 6.2], fov: 42 }}
          style={{ background: "transparent" }}
        >
          <Lighting settings={settings} />
          <Backlight settings={settings} />
          <StainedGlass settings={settings} reduced={reduced} />
          <CausticsFloor settings={settings} reduced={reduced} />
        </Canvas>
      </div>

      {/* The logo (or anything else) sits above the glass, untouched */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 10,
        }}
      >
        {children}
      </div>

      {tuning && (
        <div style={{ position: "fixed", inset: 0, zIndex: 60, pointerEvents: "none" }}>
          <div style={{ pointerEvents: "auto" }}>
            <TuningPanel settings={settings} set={set} onClose={() => setTuning(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
