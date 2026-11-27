"use client";

// Client component: the custom image loader is a client module, and
// getImageProps calls it directly while rendering.
import { getImageProps } from "next/image";
import type { CSSProperties } from "react";
import { cropSrc, focalPoint } from "@/lib/image";
import type { ImageAsset } from "@/lib/types";

export type ArtCrop = {
  /** Media query for this source, e.g. "(min-width: 768px)" or "(orientation: portrait)". */
  media: string;
  /** Frame aspect (width / height) under that query; omit to use the image uncropped. */
  ratio?: number;
};

/**
 * A `fill` image for a fixed frame (object-cover). The CDN delivers it already
 * cropped to the frame's aspect, so it stays sharp when a wide frame sits in a
 * tall box. Frames that change shape per breakpoint pass `art` sources.
 */
export function CoverImage({
  image,
  alt,
  sizes,
  ratio,
  art = [],
  className = "",
  style,
  loading = "lazy",
  fetchPriority = "auto",
  quality,
}: {
  image: ImageAsset;
  alt: string;
  sizes: string;
  /** Aspect of the frame when none of the `art` queries match. */
  ratio?: number;
  art?: ArtCrop[];
  className?: string;
  style?: CSSProperties;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
  /** Must be listed in images.qualities (next.config.ts). */
  quality?: 60 | 75 | 85;
}) {
  const common = { alt, fill: true, sizes, loading, fetchPriority, quality } as const;
  const { props } = getImageProps({ ...common, src: cropSrc(image, ratio) });
  const sources = art.map((a) => ({
    media: a.media,
    srcSet: getImageProps({ ...common, src: cropSrc(image, a.ratio) }).props.srcSet,
  }));

  // Sanity's tiny blurred preview sits behind the image while it loads.
  const placeholder: CSSProperties | undefined = image.lqip
    ? { backgroundImage: `url(${image.lqip})`, backgroundSize: "cover", backgroundPosition: "center" }
    : undefined;
  const img = (
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- props come from getImageProps (alt included)
    <img {...props} className={`object-cover ${className}`} style={{ ...props.style, ...placeholder, ...focalPoint(image), ...style }} />
  );

  if (!sources.length) return img;
  return (
    <picture>
      {sources.map((s) => (
        <source key={s.media} media={s.media} srcSet={s.srcSet} sizes={sizes} />
      ))}
      {img}
    </picture>
  );
}
