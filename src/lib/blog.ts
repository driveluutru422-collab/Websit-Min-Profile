import type { Locale, Post } from "./types";

/** A post lives only under the URL of its own language. */
export const postPath = (p: { language: Locale; slug: string }) => `/${p.language}/blog/${p.slug}`;

export const formatDate = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(iso));

/**
 * Posts for a blog listing in `locale`: that language's posts, or — if there
 * are none yet — every post, so the page is never empty.
 */
export function postsForLocale(posts: Post[], locale: Locale) {
  const own = posts.filter((p) => p.language === locale);
  return own.length ? { list: own, otherLanguage: posts.length - own.length } : { list: posts, otherLanguage: 0 };
}
