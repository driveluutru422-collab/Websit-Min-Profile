import Link from "next/link";
import { t } from "@/i18n/config";
import type { Locale, PostCategory } from "@/lib/types";

/**
 * Category links. Each category is a real page (/blog/category/…) with its own
 * title and description, rather than a client-side filter — that is what lets
 * search engines index and rank them. Swipeable row on phones.
 */
export function CategoryNav({
  categories,
  active,
  locale,
  labels,
}: {
  categories: PostCategory[];
  /** slug of the current category, or "all" */
  active: string;
  locale: Locale;
  labels: { all: string; categories: string };
}) {
  const items = [{ href: `/${locale}/blog`, key: "all", label: labels.all }].concat(
    categories.map((c) => ({ href: `/${locale}/blog/category/${c.slug}`, key: c.slug, label: t(c.title, locale) })),
  );
  return (
    <nav aria-label={labels.categories} className="border-b border-line pb-8">
      <ul className="-mx-4 flex snap-x gap-2 overflow-x-auto scroll-px-4 px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
        {items.map((item) => (
          <li key={item.key} className="shrink-0 snap-start">
            <Link
              href={item.href}
              aria-current={active === item.key ? "page" : undefined}
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full border border-line-strong px-4 text-sm text-mute transition-colors duration-200 hover:border-paper hover:text-paper aria-[current=page]:border-gold aria-[current=page]:bg-gold aria-[current=page]:text-ink"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
