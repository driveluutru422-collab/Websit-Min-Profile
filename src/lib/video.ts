import type { Project, Video } from "./types";

/** Vertical (9:16) work: its video says so, or — with no video yet — it is filed under TikTok. */
export const isVerticalProject = (p: Pick<Project, "video" | "category">) =>
  p.video ? p.video.vertical : p.category === "tiktok";
import { parseYouTubeId, youTubeEmbed, youTubeThumb } from "./youtube";

// tiktok.com/@name/video/123…, tiktok.com/embed/v2/123…, tiktok.com/player/v1/123…
const TIKTOK_RE = /tiktok\.com\/(?:@[\w.-]+\/video|embed(?:\/v2)?|player\/v1)\/(\d{8,25})/;
// vimeo.com/123456789, vimeo.com/channels/x/123456789, player.vimeo.com/video/123456789
const VIMEO_RE = /vimeo\.com\/(?:.*\/)?(?:video\/)?(\d{6,12})(?:[/?#]|$)/;

/**
 * Accepts a YouTube link or ID (watch, youtu.be, Shorts…), a full TikTok video
 * link or a Vimeo link. TikTok and YouTube Shorts are vertical; `forceVertical`
 * covers other vertical uploads.
 */
export function parseVideo(input?: string | null, forceVertical = false): Video | undefined {
  if (!input) return undefined;
  const value = input.trim();
  const tiktok = value.match(TIKTOK_RE);
  if (tiktok) return { provider: "tiktok", id: tiktok[1], vertical: true };
  const vimeo = value.match(VIMEO_RE);
  if (vimeo) return { provider: "vimeo", id: vimeo[1], vertical: forceVertical };
  const id = parseYouTubeId(value);
  if (!id) return undefined;
  return { provider: "youtube", id, vertical: forceVertical || value.includes("/shorts/") };
}

export function videoEmbedUrl(video: Video, opts: { autoplay?: boolean } = {}) {
  if (video.provider === "tiktok") {
    const params = new URLSearchParams({
      autoplay: opts.autoplay ? "1" : "0",
      description: "0",
      music_info: "0",
      rel: "0",
    });
    return `https://www.tiktok.com/player/v1/${video.id}?${params}`;
  }
  if (video.provider === "vimeo") {
    // dnt=1: Vimeo's do-not-track mode (no cookies)
    const params = new URLSearchParams({ autoplay: opts.autoplay ? "1" : "0", dnt: "1", title: "0", byline: "0", portrait: "0" });
    return `https://player.vimeo.com/video/${video.id}?${params}`;
  }
  return youTubeEmbed(video.id, opts);
}

/** Provider thumbnail, when one can be derived from the ID (YouTube only). */
export const videoThumb = (video: Video) => (video.provider === "youtube" ? youTubeThumb(video.id) : undefined);
