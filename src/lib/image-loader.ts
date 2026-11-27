"use client";

type LoaderArgs = { src: string; width: number; quality?: number };

/**
 * Resize remote images on their own CDNs instead of on our server.
 * Sanity and Unsplash (imgix) both accept w, h, q, fit, crop and auto=format.
 * `_ar` (added by cropSrc) requests a crop at that aspect ratio, centred on
 * fp-x / fp-y when a focal point is known.
 */
export default function imageLoader({ src, width, quality }: LoaderArgs) {
  const q = String(quality ?? 75);

  if (src.startsWith("https://cdn.sanity.io/") || src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", q);
    url.searchParams.set("auto", "format");

    const ratio = Number(url.searchParams.get("_ar"));
    if (ratio > 0) {
      url.searchParams.delete("_ar");
      url.searchParams.delete("ar");
      url.searchParams.set("h", String(Math.round(width / ratio)));
      url.searchParams.set("fit", "crop");
      if (url.searchParams.has("fp-x")) url.searchParams.set("crop", "focalpoint");
    } else if (!url.searchParams.has("fit")) {
      url.searchParams.set("fit", "max");
    }
    return url.toString();
  }

  // YouTube thumbnails and files in /public are already sized.
  const sep = src.includes("?") ? "&" : "?";
  return `${src}${sep}w=${width}`;
}
