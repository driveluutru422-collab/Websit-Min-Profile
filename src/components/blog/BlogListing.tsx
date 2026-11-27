import Link from "next/link";
import { Rss } from "@phosphor-icons/react/ssr";
import type { Dictionary } from "@/i18n/dictionaries";
import { postsForLocale } from "@/lib/blog";
import type { Locale, Post, PostCategory } from "@/lib/types";
import { CategoryNav } from "./CategoryNav";
import { PostCard } from "./PostCard";

/** Shared body of the blog index and the category pages. */
export function BlogListing({
  posts,
  categories,
  active,
  locale,
  labels,
  featureFirst = true,
}: {
  posts: Post[];
  categories: PostCategory[];
  active: string;
  locale: Locale;
  labels: Dictionary["blog"];
  featureFirst?: boolean;
}) {
  const { list, otherLanguage } = postsForLocale(posts, locale);
  const [first, ...rest] = featureFirst ? list : [undefined, ...list];
  const cardLabels = { minRead: labels.minRead, languages: labels.languages };
  const other: Locale = locale === "vi" ? "en" : "vi";

  return (
    <div className="container-cine pb-24 pt-12 md:pb-36 md:pt-16">
      <CategoryNav categories={categories} active={active} locale={locale} labels={labels} />

      {!list.length && <p className="py-24 text-center text-mute">{labels.empty}</p>}

      {first && (
        <div className="pt-12 md:pt-16">
          <PostCard post={first} locale={locale} labels={cardLabels} featured />
        </div>
      )}

      {rest.length > 0 && (
        <ul className="grid gap-x-8 gap-y-6 pt-10 max-sm:divide-y max-sm:divide-line sm:grid-cols-2 sm:gap-y-16 md:pt-24 lg:grid-cols-3 max-sm:[&>li+li]:pt-6">
          {rest.map((post) => (
            <li key={post!.slug}>
              <PostCard post={post!} locale={locale} labels={cardLabels} />
            </li>
          ))}
        </ul>
      )}

      <div className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 label-mono text-mute">
        {otherLanguage > 0 ? (
          <Link href={`/${other}/blog`} hrefLang={other} className="min-h-11 content-center transition-colors hover:text-paper">
            {labels.otherLanguage.replace("{n}", String(otherLanguage))} →
          </Link>
        ) : (
          <span />
        )}
        <a href={`/${locale}/blog/rss.xml`} className="inline-flex min-h-11 items-center gap-2 transition-colors hover:text-gold">
          <Rss size={14} aria-hidden /> {labels.rss}
        </a>
      </div>
    </div>
  );
}
