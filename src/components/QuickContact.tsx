"use client";

import { ChatCircleDots } from "@phosphor-icons/react/ssr";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Phones only: a small round Zalo button in the bottom corner, so the main way
 * clients get in touch is always one tap away. It waits until the visitor has
 * scrolled past the first screen, steps aside while the footer (which has the
 * contacts) is on screen, and is left out where the page already has a Zalo
 * bar or form (product pages, contact page).
 */
export function QuickContact({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const excluded = /\/(shop\/[^/]+|contact)\/?$/.test(pathname);

  useEffect(() => {
    if (excluded) return;
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.8);
    window.addEventListener("scroll", onScroll, { passive: true });
    const footer = document.querySelector("footer");
    const observer = footer ? new IntersectionObserver(([e]) => setFooterVisible(e.isIntersecting)) : null;
    if (footer) observer?.observe(footer);
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, [excluded, pathname]);

  if (!href || excluded) return null;
  const show = scrolled && !footerVisible;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      inert={!show}
      className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 grid size-13 place-items-center rounded-full border border-gold/60 bg-ink/85 text-gold shadow-[0_8px_30px_rgb(0_0_0/0.5)] backdrop-blur-md transition-[opacity,translate] duration-500 ease-(--ease-cine) md:hidden ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <ChatCircleDots size={24} weight="fill" aria-hidden />
    </a>
  );
}
