"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/types";

export type NavItem = { href: string; label: string };

const isActive = (pathname: string | undefined, href: string) =>
  !!pathname && (pathname === href || pathname.startsWith(`${href}/`));

/** Plain nav list; also used as the prerender fallback (no active state). */
export function NavList({ items, pathname }: { items: NavItem[]; pathname?: string }) {
  return (
    <ul className="flex items-center">
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="group relative flex h-11 items-center px-3 label-mono text-mute transition-colors duration-200 hover:text-paper aria-[current=page]:text-paper"
            >
              {item.label}
              <span
                aria-hidden
                className="absolute inset-x-3 bottom-2 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 ease-(--ease-cine) group-hover:scale-x-100 group-aria-[current=page]:scale-x-100"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function ActiveNavList({ items }: { items: NavItem[] }) {
  return <NavList items={items} pathname={usePathname()} />;
}

/** VI / EN switch that keeps the visitor on the same page. */
export function LangLinks({
  locale,
  pathname,
  label,
}: {
  locale: Locale;
  pathname?: string;
  label: string;
}) {
  const other: Locale = locale === "vi" ? "en" : "vi";
  const href = pathname ? pathname.replace(/^\/(vi|en)(?=\/|$)/, `/${other}`) : `/${other}`;
  return (
    <div className="flex items-center label-mono">
      <span className="px-1 text-paper">{locale.toUpperCase()}</span>
      <span aria-hidden className="text-line-strong">
        /
      </span>
      {/* accessible name starts with the visible "EN"/"VI" (WCAG 2.5.3 label in name) */}
      <Link
        href={href}
        hrefLang={other}
        lang={other}
        aria-label={`${other.toUpperCase()} — ${label}`}
        className="grid h-11 min-w-11 place-items-center px-1 text-mute transition-colors duration-200 hover:text-gold"
      >
        {other.toUpperCase()}
      </Link>
    </div>
  );
}

export function LanguageSwitch({ locale, label }: { locale: Locale; label: string }) {
  return <LangLinks locale={locale} pathname={usePathname()} label={label} />;
}
