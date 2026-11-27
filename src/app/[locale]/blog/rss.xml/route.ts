import { isLocale, t } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { postPath, postsForLocale } from "@/lib/blog";
import { getPosts, getSettings } from "@/lib/content";
import { ogImageUrl } from "@/lib/metadata";

const xml = (s: string) =>
  s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

/** RSS 2.0 feed of the blog, one per language: /vi/blog/rss.xml and /en/blog/rss.xml. */
export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });

  const [posts, settings] = await Promise.all([getPosts(), getSettings()]);
  const dict = getDictionary(locale);
  const base = (settings.siteUrl || "https://yourdomain.com").replace(/\/$/, "");
  const { list } = postsForLocale(
    posts.filter((p) => !p.noindex),
    locale,
  );

  const items = list
    .map((p) => {
      const link = `${base}${postPath(p)}`;
      return `    <item>
      <title>${xml(p.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>
      <description>${xml(p.seoDescription || p.excerpt)}</description>
      ${p.category ? `<category>${xml(t(p.category.title, p.language))}</category>` : ""}
      <enclosure url="${xml(ogImageUrl(p.cover.url))}" type="image/jpeg" length="0" />
    </item>`;
    })
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(`${dict.blog.title} — ${settings.name}`)}</title>
    <link>${base}/${locale}/blog</link>
    <atom:link href="${base}/${locale}/blog/rss.xml" rel="self" type="application/rss+xml" />
    <description>${xml(dict.blog.intro)}</description>
    <language>${locale === "vi" ? "vi-VN" : "en"}</language>
    ${list[0] ? `<lastBuildDate>${new Date(list[0].updatedAt).toUTCString()}</lastBuildDate>` : ""}
${items}
  </channel>
</rss>
`;

  return new Response(body, {
    headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
