import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { postPath } from "@/lib/blog";
import { getPostCategories, getPosts, getProducts, getProjects, getSettings } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, projects, products, posts, categories] = await Promise.all([
    getSettings(),
    getProjects(),
    getProducts(),
    getPosts(),
    getPostCategories(),
  ]);
  const base = (settings.siteUrl || "https://yourdomain.com").replace(/\/$/, "");
  const newestPost = posts[0]?.updatedAt;

  // Pages that exist in both languages.
  const shared: { path: string; lastModified?: string; priority: number; changeFrequency: "weekly" | "monthly" }[] = [
    { path: "", priority: 1, changeFrequency: "weekly" },
    { path: "/work", priority: 0.8, changeFrequency: "weekly" },
    { path: "/shop", priority: 0.7, changeFrequency: "weekly" },
    { path: "/blog", priority: 0.8, changeFrequency: "weekly", lastModified: newestPost },
    { path: "/about", priority: 0.6, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.5, changeFrequency: "monthly" },
    ...projects.map((p) => ({ path: `/work/${p.slug}`, priority: 0.7, changeFrequency: "monthly" as const })),
    ...products.map((p) => ({ path: `/shop/${p.slug}`, priority: 0.6, changeFrequency: "monthly" as const })),
    ...categories
      .filter((c) => posts.some((p) => p.category?.slug === c.slug))
      .map((c) => ({ path: `/blog/category/${c.slug}`, priority: 0.5, changeFrequency: "weekly" as const })),
  ];

  const sharedEntries = shared.map((page) => ({
    url: `${base}/vi${page.path}`,
    lastModified: page.lastModified,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${page.path}`])) },
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));

  // A post exists only in its own language (plus its translation, if any).
  const postEntries = posts
    .filter((p) => !p.noindex)
    .map((p) => ({
      url: `${base}${postPath(p)}`,
      lastModified: p.updatedAt,
      alternates: p.translation
        ? { languages: { [p.language]: `${base}${postPath(p)}`, [p.translation.language]: `${base}${postPath(p.translation)}` } }
        : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

  return [...sharedEntries, ...postEntries];
}
