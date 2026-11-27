import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { BlogListing } from "@/components/blog/BlogListing";
import { PageIntro } from "@/components/ui";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { postPath, postsForLocale } from "@/lib/blog";
import { getPostCategories, getPosts, getSettings } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import type { Locale } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await rootLocale()) as Locale;
  const dict = getDictionary(locale);
  const posts = await getPosts();
  return pageMetadata({
    locale,
    path: "/blog",
    title: dict.blog.metaTitle,
    description: dict.blog.intro,
    image: postsForLocale(posts, locale).list[0]?.cover,
    rss: `/${locale}/blog/rss.xml`,
  });
}

export default async function BlogPage() {
  const locale = await rootLocale();
  if (!isLocale(locale)) return null;
  const dict = getDictionary(locale);
  const [posts, categories, settings] = await Promise.all([getPosts(), getPostCategories(), getSettings()]);
  const used = categories.filter((c) => posts.some((p) => p.category?.slug === c.slug));
  const base = (settings.siteUrl || "").replace(/\/$/, "");

  // Blog + its posts as structured data, so search engines read the listing as a blog.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${dict.blog.title} — ${settings.name}`,
    description: dict.blog.intro,
    url: `${base}/${locale}/blog`,
    inLanguage: locale === "vi" ? "vi-VN" : "en",
    author: { "@type": "Person", name: settings.name, url: `${base}/${locale}/about` },
    blogPost: postsForLocale(posts, locale).list.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${base}${postPath(p)}`,
      datePublished: p.publishedAt,
      dateModified: p.updatedAt,
      image: p.cover.url,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageIntro index="03" label="Journal" title={dict.blog.title} intro={dict.blog.intro} />
      <BlogListing posts={posts} categories={used} active="all" locale={locale} labels={dict.blog} />
    </>
  );
}
