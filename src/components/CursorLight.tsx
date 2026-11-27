"use client";

import { useEffect, useRef } from "react";

export type CursorLabels = Record<"view" | "play" | "zoom" | "read", string>;

const INTERACTIVE = "a, button, [role='button'], summary, label, select, input, textarea";
const MEDIA = "img, video, picture, iframe, canvas";

/**
 * Two quiet layers that follow the mouse:
 * - a small pool of warm tungsten light drifting a beat behind the pointer,
 *   dimmed over photos and video so footage is never washed out;
 * - a hairline focus ring that only appears over something clickable — and
 *   over a project, video, photo or post opens into a small label
 *   ("Xem", "Phát", "Phóng to", "Đọc") taken from that element's data-cursor.
 * Mouse only; the native cursor stays everywhere except under a label.
 * Positions are written as transforms in one rAF loop that sleeps when still.
 */
export function CursorLight({ labels }: { labels: CursorLabels }) {
  const lightRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const light = lightRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!light || !ring || !label || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    root.classList.add("cursor-fx");

    const pos = { x: -999, y: -999 }; // pointer
    const lightPos = { ...pos };
    const ringPos = { ...pos };
    let frame = 0;
    let state = "";
    let text = "";

    const tick = () => {
      const instant = reduced.matches;
      lightPos.x += (pos.x - lightPos.x) * (instant ? 1 : 0.075); // slow, cinematic drift
      lightPos.y += (pos.y - lightPos.y) * (instant ? 1 : 0.075);
      ringPos.x += (pos.x - ringPos.x) * (instant ? 1 : 0.3); // close, but never glued
      ringPos.y += (pos.y - ringPos.y) * (instant ? 1 : 0.3);
      light.style.transform = `translate3d(${lightPos.x}px, ${lightPos.y}px, 0)`;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      const settled =
        Math.abs(pos.x - lightPos.x) + Math.abs(pos.y - lightPos.y) < 0.3 &&
        Math.abs(pos.x - ringPos.x) + Math.abs(pos.y - ringPos.y) < 0.3;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const setState = (next: string, nextText = "") => {
      if (next !== state) {
        state = next;
        ring.dataset.state = next;
      }
      if (nextText !== text) {
        text = nextText;
        label.textContent = nextText;
      }
    };

    /** What is under the pointer decides the ring: label, focus ring or nothing. */
    const evaluate = (target: Element | null) => {
      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      const interactive = target?.closest(INTERACTIVE);
      const key = labelled?.dataset.cursor as keyof CursorLabels | undefined;
      if (!target || target.closest("iframe")) setState("hidden");
      else if (labelled && key && labels[key] && (!interactive || interactive === labelled || interactive.contains(labelled)))
        setState("label", labels[key]);
      else if (interactive) setState("link");
      else setState("hidden");
      light.dataset.dim = String(!!target?.closest(MEDIA) || state === "label");
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (light.dataset.on !== "true") {
        // first appearance: start where the mouse is, not sliding in from a corner
        lightPos.x = ringPos.x = event.clientX;
        lightPos.y = ringPos.y = event.clientY;
        light.dataset.on = "true";
      }
      pos.x = event.clientX;
      pos.y = event.clientY;
      evaluate(event.target as Element | null);
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // Scrolling moves the page under a still mouse: re-check what is there now.
    let scrollCheck = 0;
    const onScroll = () => {
      if (light.dataset.on !== "true" || scrollCheck) return;
      scrollCheck = requestAnimationFrame(() => {
        scrollCheck = 0;
        evaluate(document.elementFromPoint(pos.x, pos.y));
      });
    };
    const onLeave = (event: MouseEvent) => {
      if (event.relatedTarget) return;
      light.dataset.on = "false"; // pointer left the window
      setState("hidden");
    };
    const onDown = () => ring.setAttribute("data-press", "true");
    const onUp = () => ring.removeAttribute("data-press");

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseout", onLeave);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scrollCheck);
      root.classList.remove("cursor-fx");
    };
  }, [labels]);

  return (
    <>
      <div ref={lightRef} aria-hidden className="cursor-light" />
      <div ref={ringRef} aria-hidden className="cursor-ring" data-state="hidden">
        <span ref={labelRef} className="cursor-label" />
      </div>
    </>
  );
}
