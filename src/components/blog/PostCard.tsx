import Link from "next/link";
import { t } from "@/i18n/config";
import { formatDate, postPath } from "@/lib/blog";
import { readingMinutes } from "@/lib/portable-text";
import type { Locale, Post } from "@/lib/types";
import { CoverImage } from "../CoverImage";

export type PostCardLabels = { minRead: string; languages: Record<Locale, string> };

function Meta({ post, locale, labels }: { post: Post; locale: Locale; labels: PostCardLabels }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 label-mono text-mute max-sm:text-[0.6875rem]">
      {post.category && <span className="text-gold">{t(post.category.title, locale)}</span>}
      <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
      <span>{labels.minRead.replace("{n}", String(readingMinutes(post.body)))}</span>
      {post.language !== locale && <span className="border border-line-strong px-1.5">{labels.languages[post.language]}</span>}
    </p>
  );
}

/**
 * A post in a listing. The whole card is one link (stretched over the title
 * link), the heading level is configurable so listings keep a clean outline.
 */
export function PostCard({
  post,
  locale,
  labels,
  featured = false,
  headingLevel: H = "h2",
}: {
  post: Post;
  locale: Locale;
  labels: PostCardLabels;
  /** Large two-column layout for the newest post. */
  featured?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  const other = post.language !== locale ? post.language : undefined;
  // Phones: every post after the featured one is a compact row (thumbnail +
  // title + date), so "Đọc tiếp" and long listings stay short to scroll.
  return (
    <article
      className={`group relative ${
        featured ? "grid gap-5 md:grid-cols-12 md:items-center md:gap-10" : "grid grid-cols-[7.5rem_1fr] items-start gap-4 sm:block"
      }`}
    >
      <div className={`matte relative overflow-hidden bg-ink-2 ${featured ? "aspect-video md:col-span-7" : "aspect-[4/3] sm:aspect-video"}`}>
        <CoverImage
          image={post.cover}
          alt={post.cover.alt || post.title}
          ratio={16 / 9}
          art={featured ? undefined : [{ media: "(max-width: 639px)", ratio: 4 / 3 }]}
          sizes={featured ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 120px"}
          loading={featured ? "eager" : "lazy"}
          fetchPriority={featured ? "high" : "auto"}
          className="transition-transform duration-[1200ms] ease-(--ease-cine) group-hover:scale-[1.04]"
        />
      </div>
      <div className={featured ? "md:col-span-5" : "min-w-0 sm:mt-5"}>
        <Meta post={post} locale={locale} labels={labels} />
        <H
          lang={other}
          className={`font-serif italic leading-snug ${
            featured ? "mt-3 text-[1.75rem] md:text-5xl md:leading-[1.08]" : "mt-1.5 text-lg sm:mt-3 sm:text-2xl"
          }`}
        >
          {/* stretched link: the whole card opens the post */}
          <Link
            href={postPath(post)}
            hrefLang={post.language}
            data-cursor="read"
            className="transition-colors after:absolute after:inset-0 group-hover:text-gold"
          >
            {post.title}
          </Link>
        </H>
        <p lang={other} className={`mt-3 text-mute ${featured ? "md:text-lg" : "line-clamp-3 max-sm:hidden"}`}>
          {post.excerpt}
        </p>
      </div>
    </article>
  );
}
