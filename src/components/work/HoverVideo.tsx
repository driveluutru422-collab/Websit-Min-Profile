"use client";

import { useEffect, useRef, useState } from "react";

type NetworkInfo = { saveData?: boolean };

/**
 * Silent preview loop. With a mouse it plays while the card is hovered or
 * focused; on touch screens (no hover) it plays while the card sits in the
 * middle of the screen instead. Skipped for reduced motion and Data Saver.
 */
export function HoverVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const video = ref.current;
    const card = video?.closest("a");
    if (!video || !card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if ((navigator as Navigator & { connection?: NetworkInfo }).connection?.saveData) return;

    const play = () => {
      video.preload = "auto";
      void video.play().catch(() => {});
    };
    const stop = () => video.pause();

    if (window.matchMedia("(hover: none)").matches) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          setInView(entry.isIntersecting);
          if (entry.isIntersecting) play();
          else stop();
        },
        { rootMargin: "-30% 0px -30% 0px" },
      );
      observer.observe(card);
      return () => observer.disconnect();
    }

    card.addEventListener("pointerenter", play);
    card.addEventListener("focus", play);
    card.addEventListener("pointerleave", stop);
    card.addEventListener("blur", stop);
    return () => {
      card.removeEventListener("pointerenter", play);
      card.removeEventListener("focus", play);
      card.removeEventListener("pointerleave", stop);
      card.removeEventListener("blur", stop);
    };
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      className={`absolute inset-0 size-full object-cover transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 ${
        inView ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
