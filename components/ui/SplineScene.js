"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";

/* Use the base (client) entry, not "@splinetool/react-spline/next" — the
   /next export is an async Server Component and cannot be rendered inside
   a "use client" module. Loaded lazily so the runtime stays out of the
   initial bundle and never server-renders. */
const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
  loading: () => null,
});

/**
 * Renders a published Spline scene when one is configured, and a
 * lightweight native scene when it is not.
 *
 * To use the real scene: in Spline open the file → Export → Code / Public URL,
 * copy the ".splinecode" link, and add it to .env.local as
 *
 *   NEXT_PUBLIC_SPLINE_SCENE=https://prod.spline.design/xxxx/scene.splinecode
 *
 * Nothing else needs to change — this component picks it up automatically.
 */
export default function SplineScene({ scene, fallback = null, style = {} }) {
  const url = (scene || process.env.NEXT_PUBLIC_SPLINE_SCENE || "").trim();
  // The runtime only accepts published ".splinecode" scenes — a ".spline" file
  // is the editor project and is rejected. Anything else falls back silently.
  const isLoadable = /\.splinecode(\?.*)?$/i.test(url);

  if (!isLoadable) return fallback;

  return (
    <div style={{ position: "absolute", inset: 0, ...style }}>
      <Suspense fallback={fallback}>
        <Spline scene={url} style={{ width: "100%", height: "100%" }} />
      </Suspense>
    </div>
  );
}
