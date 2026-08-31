"use client";
import { useState, useEffect, useRef } from "react";

export function useAnimatedCounter(end, duration = 1100, delay = 0) {
  const [count, setCount] = useState(0);
  const frameRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (end === 0) { setCount(0); return; }

    timerRef.current = setTimeout(() => {
      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out-cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        setCount(Math.round(eased * end));
        if (progress < 1) {
          frameRef.current = requestAnimationFrame(tick);
        }
      };

      frameRef.current = requestAnimationFrame(tick);
    }, delay);

    return () => {
      clearTimeout(timerRef.current);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [end, duration, delay]);

  return count;
}
