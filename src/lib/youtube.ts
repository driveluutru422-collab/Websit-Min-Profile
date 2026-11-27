/** Accepts a full YouTube URL (watch, youtu.be, shorts, embed) or a bare ID. */
export function parseYouTubeId(input?: string | null): string {
  if (!input) return "";
  const value = input.trim();
  const match = value.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
  if (match) return match[1];
  return /^[\w-]{11}$/.test(value) ? value : "";
}

export const youTubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;

export const youTubeEmbed = (id: string, opts: { autoplay?: boolean } = {}) => {
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
    ...(opts.autoplay ? { autoplay: "1" } : {}),
  });
  return `https://www.youtube-nocookie.com/embed/${id}?${params}`;
};
