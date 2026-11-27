"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/**
 * The logo link. From another page it navigates home as usual (Next scrolls the
 * new page to the top). On the home page itself — scrolled halfway down, or at
 * /vi#work — a normal link would do nothing, so it scrolls back to the top and
 * drops the #hash instead.
 */
export function HomeLink({
  href,
  label,
  className,
  children,
}: {
  href: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={className}
      onClick={(event) => {
        if (window.location.pathname.replace(/\/$/, "") !== href) return;
        event.preventDefault();
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        if (window.location.hash || window.location.search) window.history.replaceState(null, "", href);
      }}
    >
      {children}
    </Link>
  );
}
