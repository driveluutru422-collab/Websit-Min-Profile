"use client";

import { useEffect, useRef } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

/** Running 24 fps SMPTE-style timecode, like a camera viewfinder. Decorative. */
export function Timecode({ fps = 24 }: { fps?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let last = -1;
    let raf = 0;
    const tick = (now: number) => {
      const frames = Math.floor(((now - start) / 1000) * fps);
      if (frames !== last && ref.current) {
        last = frames;
        const f = frames % fps;
        const s = Math.floor(frames / fps) % 60;
        const m = Math.floor(frames / (fps * 60)) % 60;
        const h = Math.floor(frames / (fps * 3600));
        ref.current.textContent = `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fps]);

  return (
    <span ref={ref} aria-hidden className="tabular-nums">
      00:00:00:00
    </span>
  );
}
