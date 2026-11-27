"use client";

import { Play, X } from "@phosphor-icons/react/ssr";
import { useRef, useState } from "react";
import { youTubeEmbed } from "@/lib/youtube";

/** A play button that opens a YouTube video full-screen in a modal dialog. */
export function VideoDialog({
  youtubeId,
  label,
  closeLabel,
  title,
}: {
  youtubeId: string;
  label: string;
  closeLabel: string;
  title: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  if (!youtubeId) return null;

  const show = () => {
    setOpen(true);
    dialogRef.current?.showModal();
    document.documentElement.style.overflow = "hidden";
  };

  return (
    <>
      <button type="button" onClick={show} className="group inline-flex min-h-11 items-center gap-4 text-left">
        <span className="relative grid size-16 place-items-center rounded-full border border-gold text-gold transition-colors duration-300 group-hover:bg-gold group-hover:text-ink md:size-20">
          <span aria-hidden className="absolute inset-0 rounded-full border border-gold/40 motion-safe:animate-ping" />
          <Play size={22} weight="fill" aria-hidden className="translate-x-0.5" />
        </span>
        <span className="label-mono text-paper">{label}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-label={title}
        onClose={() => {
          setOpen(false);
          document.documentElement.style.overflow = "";
        }}
        onClick={(e) => {
          // click on the dark backdrop closes
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="m-auto w-[min(92vw,calc(85dvh*16/9))] max-w-none border-0 bg-transparent p-0 text-paper"
      >
        <div className="mb-3 flex items-center justify-between gap-4">
          <p className="label-mono text-mute">{title}</p>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={closeLabel}
            className="grid size-11 place-items-center rounded-full transition-colors hover:bg-paper/10"
          >
            <X size={22} aria-hidden />
          </button>
        </div>
        <div className="relative aspect-video w-full bg-ink-2">
          {open && (
            <iframe
              className="absolute inset-0 size-full"
              src={youTubeEmbed(youtubeId, { autoplay: true })}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            />
          )}
        </div>
      </dialog>
    </>
  );
}
