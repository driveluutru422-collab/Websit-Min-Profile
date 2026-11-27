"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Transparent over the hero, turns into a blurred bar once the page scrolls. */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled}
      className="group/header fixed inset-x-0 top-0 z-40 border-b border-transparent transition-[background-color,border-color] duration-500 before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:h-32 before:bg-linear-to-b before:from-ink/70 before:to-transparent before:transition-opacity before:duration-500 data-[scrolled=true]:border-line data-[scrolled=true]:bg-ink/85 data-[scrolled=true]:backdrop-blur-md data-[scrolled=true]:before:opacity-0"
    >
      {children}
    </header>
  );
}
