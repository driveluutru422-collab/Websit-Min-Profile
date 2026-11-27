"use client";

import { Pause, Play } from "@phosphor-icons/react/ssr";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { sizedUrl } from "@/lib/image";
import type { ImageAsset } from "@/lib/types";
import { CoverImage } from "../CoverImage";

const SLIDE_MS = 6500;
const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getReducedMotion = () => window.matchMedia(REDUCED).matches;

/**
 * Hero background: a looping silent video when one is set in the CMS,
 * otherwise a slow Ken Burns crossfade through stills. Always pausable.
 */
export function HeroMedia({
  images,
  videoUrl,
  pauseLabel,
  playLabel,
}: {
  images: ImageAsset[];
  videoUrl?: string;
  pauseLabel: string;
  playLabel: string;
}) {
  const [index, setIndex] = useState(0);
  // null = visitor hasn't chosen; then follow their reduced-motion setting.
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const paused = userPaused ?? reducedMotion;
  const videoRef = useRef<HTMLVideoElement>(null);
  // Slides are mounted lazily: only the first one competes with the page load;
  // the next one is fetched once the page has loaded, then one slide ahead.
  // Slides stay mounted once loaded so the crossfade back to the first one still works.
  const [mountedCount, setMountedCount] = useState(1);

  useEffect(() => {
    let timer = 0;
    const start = () =>
      (timer = window.setTimeout(() => setMountedCount((m) => Math.max(m, Math.min(images.length, 2))), 1200));
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      window.clearTimeout(timer);
    };
  }, [images.length]);

  useEffect(() => {
    if (paused) videoRef.current?.pause();
  }, [paused]);

  useEffect(() => {
    if (videoUrl || paused || images.length < 2) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setIndex((i) => (i + 1) % images.length);
      // keep one slide ahead loaded
      setMountedCount((m) => Math.min(images.length, m + 1));
    }, SLIDE_MS);
    return () => window.clearInterval(id);
  }, [videoUrl, paused, images.length]);

  const toggle = () => {
    const next = !paused;
    setUserPaused(next);
    if (!next) void videoRef.current?.play();
  };

  return (
    <>
      <div className="absolute inset-0 bg-ink" aria-hidden>
        {videoUrl ? (
          <video
            ref={videoRef}
            className="size-full object-cover"
            src={videoUrl}
            poster={images[0] ? sizedUrl(images[0].url, 1920) : undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
        ) : (
          images.slice(0, mountedCount).map((image, i) => (
            <div
              key={image.url}
              className="absolute inset-0 transition-opacity duration-[1800ms] ease-in-out"
              style={{ opacity: i === index ? 1 : 0 }}
            >
              <CoverImage
                // remount restarts the Ken Burns move each time a slide comes in
                key={i === index ? `active-${index}` : "idle"}
                image={image}
                alt=""
                sizes="100vw"
                quality={60}
                // phones held upright get a tall crop instead of a stretched widescreen frame
                art={[{ media: "(orientation: portrait)", ratio: 1 / 2 }]}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "low"}
                className={i === index ? "kenburns" : ""}
                style={{ animationPlayState: paused ? "paused" : "running" }}
              />
            </div>
          ))
        )}
      </div>

      {(videoUrl || images.length > 1) && (
        <button
          type="button"
          onClick={toggle}
          aria-label={paused ? playLabel : pauseLabel}
          aria-pressed={paused}
          className="absolute right-4 top-20 z-30 grid size-11 place-items-center rounded-full border border-line-strong bg-ink/40 text-paper backdrop-blur-sm transition-colors hover:bg-paper hover:text-ink md:right-8 md:top-28"
        >
          {paused ? <Play size={16} weight="fill" aria-hidden /> : <Pause size={16} weight="fill" aria-hidden />}
        </button>
      )}
    </>
  );
}
