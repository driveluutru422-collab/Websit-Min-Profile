"use client";

import Image from "next/image";
import { CaretLeft, CaretRight, X } from "@phosphor-icons/react/ssr";
import { useCallback, useEffect, useRef, useState } from "react";
import { focalPoint } from "@/lib/image";
import type { ImageAsset } from "@/lib/types";

export type GalleryLabels = { close: string; prev: string; next: string; open: string };

/**
 * Image grid with an accessible lightbox (native <dialog>: focus trap + Esc).
 * layout="frames" shows uniform 2.39:1 film frames; "masonry" keeps each ratio.
 */
export function Gallery({
  images,
  labels,
  layout = "frames",
  wideSizes = "(min-width: 1536px) 1440px, 95vw",
  halfSizes = "(min-width: 1536px) 720px, (min-width: 768px) 48vw, 95vw",
}: {
  images: ImageAsset[];
  labels: GalleryLabels;
  layout?: "frames" | "masonry";
  /** `sizes` for a frame spanning the full gallery width (override when the gallery sits in a column). */
  wideSizes?: string;
  /** `sizes` for a frame in the two-column grid. */
  halfSizes?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<number | null>(null);

  const open = (i: number) => {
    setCurrent(i);
    dialogRef.current?.showModal();
    document.documentElement.style.overflow = "hidden";
  };
  const step = useCallback(
    (dir: 1 | -1) => setCurrent((i) => (i === null ? i : (i + dir + images.length) % images.length)),
    [images.length],
  );

  useEffect(() => {
    if (current === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, step]);

  const image = current === null ? null : images[current];

  return (
    <>
      {layout === "masonry" ? (
        // two columns even on phones: behind-the-scenes photos read fine small, and the lightbox is a tap away
        <ul className="columns-2 gap-2 sm:gap-4 lg:columns-3 [&>li]:mb-2 sm:[&>li]:mb-4">
          {images.map((img, i) => (
            <li key={`${img.url}-${i}`} className="break-inside-avoid">
              <Thumb image={img} index={i} total={images.length} onOpen={open} label={labels.open}
                sizes="(min-width: 1536px) 480px, (min-width: 1024px) 31vw, 48vw" />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {images.map((img, i) => (
            <li key={`${img.url}-${i}`} className={images.length % 2 === 1 && i === 0 ? "md:col-span-2" : undefined}>
              <Thumb image={img} index={i} total={images.length} onOpen={open} label={labels.open} frame
                sizes={images.length % 2 === 1 && i === 0 ? wideSizes : halfSizes} />
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialogRef}
        aria-label={image?.alt || labels.open}
        onClose={() => {
          setCurrent(null);
          document.documentElement.style.overflow = "";
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none border-0 bg-transparent p-0 text-paper"
      >
        <div className="flex h-full flex-col">
          <div className="container-cine flex h-16 shrink-0 items-center justify-between">
            <p className="label-mono tabular-nums text-mute">
              {current !== null && `${String(current + 1).padStart(2, "0")} / ${String(images.length).padStart(2, "0")}`}
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              aria-label={labels.close}
              className="grid size-11 place-items-center rounded-full transition-colors hover:bg-paper/10"
            >
              <X size={22} aria-hidden />
            </button>
          </div>
          <div className="relative flex-1">
            {image && (
              <Image
                key={image.url}
                src={image.url}
                alt={image.alt ?? ""}
                fill
                sizes="100vw"
                quality={85}
                className="fade-in object-contain px-4 md:px-20"
              />
            )}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label={labels.prev}
                  className="absolute left-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-ink/60 transition-colors hover:bg-paper hover:text-ink md:left-6"
                >
                  <CaretLeft size={22} aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label={labels.next}
                  className="absolute right-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-ink/60 transition-colors hover:bg-paper hover:text-ink md:right-6"
                >
                  <CaretRight size={22} aria-hidden />
                </button>
              </>
            )}
          </div>
          <p className="container-cine h-14 shrink-0 pt-4 text-center text-sm text-mute">{image?.alt}</p>
        </div>
      </dialog>
    </>
  );
}

function Thumb({
  image,
  index,
  total,
  onOpen,
  label,
  sizes,
  frame = false,
}: {
  image: ImageAsset;
  index: number;
  total: number;
  onOpen: (i: number) => void;
  label: string;
  sizes: string;
  frame?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(index)}
      aria-label={`${label} ${index + 1}/${total}${image.alt ? `: ${image.alt}` : ""}`}
      data-cursor="zoom"
      className={`group relative block w-full ${frame ? "aspect-[2.39/1]" : ""}`}
      style={frame ? undefined : { aspectRatio: `${image.width} / ${image.height}` }}
    >
      {/* matte on an inner layer so the button's own focus ring is never clipped */}
      <span className="matte absolute inset-0 overflow-hidden bg-ink-2">
        <Image
          src={image.url}
          alt=""
          fill
          sizes={sizes}
          placeholder={image.lqip ? "blur" : "empty"}
          blurDataURL={image.lqip}
          style={focalPoint(image)}
          className="object-cover transition-transform duration-[1200ms] ease-(--ease-cine) group-hover:scale-[1.03]"
        />
      </span>
      <span aria-hidden className="viewfinder absolute inset-3 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
    </button>
  );
}
