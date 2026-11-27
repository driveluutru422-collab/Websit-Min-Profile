"use client";

import { CaretDown } from "@phosphor-icons/react/ssr";
import { useEffect, useState } from "react";
import type { Heading } from "@/lib/portable-text";

function Items({ headings, active }: { headings: Heading[]; active?: string }) {
  return (
    <ol className="space-y-1 border-l border-line">
      {headings.map((h) => (
        <li key={h.id}>
          <a
            href={`#${h.id}`}
            aria-current={active === h.id ? "location" : undefined}
            className={`-ml-px block border-l py-1.5 text-sm leading-snug transition-colors duration-200 hover:text-paper aria-[current=location]:border-gold aria-[current=location]:text-paper ${
              h.level === 3 ? "pl-8" : "pl-4"
            } border-transparent text-mute`}
          >
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/**
 * Table of contents built from the post's H2/H3 headings. On wide screens it
 * sits in the sticky sidebar and marks the section being read; on phones it is
 * a collapsed "Mục lục" above the article.
 */
export function TableOfContents({ headings, label }: { headings: Heading[]; label: string }) {
  const [active, setActive] = useState<string>();

  useEffect(() => {
    const targets = headings.map((h) => document.getElementById(h.id)).filter((el): el is HTMLElement => !!el);
    if (!targets.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 2) return null;
  return (
    <>
      <details className="group border-y border-line lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between label-mono text-mute [&::-webkit-details-marker]:hidden">
          {label}
          <CaretDown size={14} aria-hidden className="transition-transform duration-300 group-open:rotate-180" />
        </summary>
        <nav aria-label={label} className="pb-4">
          <Items headings={headings} active={active} />
        </nav>
      </details>
      <nav aria-label={label} className="hidden lg:block">
        <p className="label-mono text-mute">{label}</p>
        <div className="mt-4">
          <Items headings={headings} active={active} />
        </div>
      </nav>
    </>
  );
}
