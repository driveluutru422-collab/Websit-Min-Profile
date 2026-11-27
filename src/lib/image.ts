import type { CSSProperties } from "react";
import type { ImageAsset } from "./types";

/**
 * object-position from the focal point set in the CMS, so a crop (e.g. a
 * landscape cover shown in a tall frame on phones) keeps the subject in view.
 */
export function focalPoint(image?: ImageAsset | null): CSSProperties | undefined {
  const h = image?.hotspot;
  if (!h) return undefined;
  return { objectPosition: `${Math.round(h.x * 100)}% ${Math.round(h.y * 100)}%` };
}

const CROPPABLE = /^https:\/\/(cdn\.sanity\.io|images\.unsplash\.com)\//;

/** A CDN-resized URL for places that can't use next/image (video posters). */
export function sizedUrl(src: string, width: number): string {
  if (!CROPPABLE.test(src)) return src;
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", "60");
  url.searchParams.set("auto", "format");
  if (!url.searchParams.has("fit")) url.searchParams.set("fit", "max");
  return url.toString();
}

/**
 * A src that asks the image CDN for a crop at `ratio` (width / height) around
 * the focal point. Without it, a wide 2.39:1 frame shown in a tall 4:5 card is
 * fetched at the card's *width* and stretched to its *height* — soft on every
 * screen and badly so on phones. The custom loader turns `_ar` into w + h.
 */
export function cropSrc(image: ImageAsset, ratio?: number): string {
  if (!ratio || !CROPPABLE.test(image.url)) return image.url;
  // Only crop when the image is wider than the frame; narrower images fill by width already.
  if (!image.width || !image.height || image.width / image.height <= ratio * 1.04) return image.url;
  const url = new URL(image.url);
  url.searchParams.set("_ar", ratio.toFixed(4));
  if (image.hotspot) {
    url.searchParams.set("fp-x", image.hotspot.x.toFixed(3));
    url.searchParams.set("fp-y", image.hotspot.y.toFixed(3));
  }
  return url.toString();
}
