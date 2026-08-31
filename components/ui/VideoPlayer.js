"use client";

import { useEffect, useRef } from "react";

/* ── YouTube IFrame API loader (once per page) ──────────────── */
let ytApiPromise = null;
function loadYT() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!ytApiPromise) {
    ytApiPromise = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        resolve(window.YT);
      };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(s);
    });
  }
  return ytApiPromise;
}

export function getYouTubeId(url) {
  if (!url) return null;
  const m = url.match(
    /(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  return m ? m[1] : null;
}

const WATCH_THRESHOLD = 0.9; // 90% of the video

/**
 * In-app video player that reports when the video has actually
 * been watched (>= 90%). Supports YouTube URLs and direct video
 * files (Supabase Storage uploads).
 */
export default function VideoPlayer({ url, onWatched }) {
  const containerRef = useRef(null);
  const firedRef = useRef(false);
  const ytId = getYouTubeId(url);

  useEffect(() => {
    if (!ytId) return;
    let player = null;
    let interval = null;
    let cancelled = false;

    loadYT().then((YT) => {
      if (cancelled || !YT || !containerRef.current) return;
      player = new YT.Player(containerRef.current, {
        videoId: ytId,
        playerVars: { rel: 0, modestbranding: 1 },
      });
      interval = setInterval(() => {
        try {
          const d = player?.getDuration?.();
          const t = player?.getCurrentTime?.();
          if (d > 0 && t / d >= WATCH_THRESHOLD && !firedRef.current) {
            firedRef.current = true;
            clearInterval(interval);
            onWatched?.();
          }
        } catch { /* player not ready yet */ }
      }, 1000);
    });

    return () => {
      cancelled = true;
      if (interval) clearInterval(interval);
      try { player?.destroy?.(); } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ytId]);

  if (ytId) {
    return (
      <div style={{ position: "relative", paddingTop: "56.25%", borderRadius: 10, overflow: "hidden", background: "#0B1F3A" }}>
        <div ref={containerRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      </div>
    );
  }

  // Direct video file (e.g. uploaded to Supabase Storage)
  return (
    <video
      controls
      controlsList="nodownload"
      style={{ width: "100%", borderRadius: 10, background: "#0B1F3A", maxHeight: 420 }}
      src={url}
      onTimeUpdate={(e) => {
        const v = e.currentTarget;
        if (v.duration > 0 && v.currentTime / v.duration >= WATCH_THRESHOLD && !firedRef.current) {
          firedRef.current = true;
          onWatched?.();
        }
      }}
    />
  );
}
