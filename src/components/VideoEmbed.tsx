"use client";

import { Play } from "@phosphor-icons/react/ssr";
import { useState } from "react";
import type { ImageAsset, Video } from "@/lib/types";
import { videoEmbedUrl, videoThumb } from "@/lib/video";
import { CoverImage } from "./CoverImage";

const PROVIDER_NAME: Record<Video["provider"], string> = { youtube: "YouTube", tiktok: "TikTok", vimeo: "Vimeo" };

/**
 * Lightweight YouTube / TikTok player: shows our own poster frame and only
 * loads the provider's heavy player after the visitor presses play.
 * Vertical videos (TikTok, Shorts) get a 9:16 frame.
 */
export function VideoEmbed({
  video,
  title,
  poster,
  playLabel,
  eager = false,
  sizes,
}: {
  video: Video;
  title: string;
  poster?: ImageAsset;
  playLabel: string;
  /** true when the player is above the fold (it is then the page's LCP image). */
  eager?: boolean;
  sizes?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const posterUrl = poster?.url ?? videoThumb(video);

  return (
    <div className={`relative w-full overflow-hidden bg-ink-2 ${video.vertical ? "aspect-[9/16]" : "aspect-video"}`}>
      {playing ? (
        <iframe
          className="absolute inset-0 size-full"
          src={videoEmbedUrl(video, { autoplay: true })}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`${playLabel}: ${title}`}
          data-cursor="play"
          className="group absolute inset-0 size-full"
        >
          {posterUrl && (
            <CoverImage
              image={poster ?? { url: posterUrl, width: 1280, height: 720 }}
              alt=""
              sizes={sizes ?? (video.vertical ? "(min-width: 768px) 460px, 95vw" : "(min-width: 1536px) 1440px, 95vw")}
              ratio={video.vertical ? 9 / 16 : 16 / 9}
              loading={eager ? "eager" : "lazy"}
              fetchPriority={eager ? "high" : "auto"}
              className="transition-transform duration-[1400ms] ease-(--ease-cine) group-hover:scale-[1.02]"
            />
          )}
          <span aria-hidden className="absolute inset-0 bg-ink/25 transition-colors duration-500 group-hover:bg-ink/10" />
          <span aria-hidden className="viewfinder absolute inset-4 md:inset-8" />
          <span className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-paper/95 text-ink transition-transform duration-300 group-hover:scale-110 md:size-28">
            <Play size={30} weight="fill" aria-hidden className="translate-x-0.5" />
          </span>
        </button>
      )}
      {/* outside the button so the button's accessible name matches its visible content */}
      {!playing && (video.vertical || !posterUrl) && (
        <span aria-hidden className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 label-mono text-paper/80">
          {video.vertical && "9:16 · "}
          {PROVIDER_NAME[video.provider]}
        </span>
      )}
    </div>
  );
}
