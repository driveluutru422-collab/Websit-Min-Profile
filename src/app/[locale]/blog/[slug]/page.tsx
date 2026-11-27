import Link from "next/link";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { Suspense } from "react";
import { PostBody } from "@/components/blog/PostBody";
import { PostCard } from "@/components/blog/PostCard";
import { ShareLinks } from "@/components/blog/ShareLinks";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { CoverImage } from "@/components/CoverImage";
import { ArrowLink, SectionHeader } from "@/components/ui";
import { ProjectRows } from "@/components/work/ProjectRows";
import { ogLocale, t } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { formatDate, postPath } from "@/lib/blog";
import { getPost, getPosts, getProjects, getSettings } from "@/lib/content";
import { ogImageUrl } from "@/lib/metadata";
import { getHeadings, plainText, readingMinutes } from "@/lib/portable-text";
import type { Locale, Post } from "@/lib/types";

export async function generateStaticParams() {
  const posts = await getPosts();
  // Prerender every post; the page itself redirects a post opened under the wrong language.
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "__placeholder__" }];
}

function alternates(post: Post) {
  const languages: Record<string, string> = { [post.language]: postPath(post) };
  if (post.translation) languages[post.translation.language] = postPath(post.translation);
  languages["x-default"] = languages.vi ?? postPath(post);
  return languages;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([getPost(slug), getSettings()]);
  if (!post) return {};
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const image = { url: ogImageUrl(post.cover.url), width: 1200, height: 630, alt: post.cover.alt || post.title };
  return {
    title,
    description,
    alternates: {
      canonical: postPath(post),
      languages: alternates(post),
      types: { "application/rss+xml": `/${post.language}/blog/rss.xml` },
    },
    openGraph: {
      type: "article",
      title: `${title} — ${settings.name}`,
      description,
      url: postPath(post),
      siteName: settings.name,
      locale: ogLocale[post.language],
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [settings.name],
      section: post.category ? t(post.category.title, post.language) : undefined,
      tags: post.tags,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
    robots: post.noindex ? { index: false, follow: true } : undefined,
  };
}

export default function BlogPostPage({ params }: PageProps<"/[locale]/blog/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <PostContent params={params} />
    </Suspense>
  );
}

async function PostContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = (await rootLocale()) as Locale;
  const [post, posts, projects, settings] = await Promise.all([getPost(slug), getPosts(), getProjects(), getSettings()]);
  if (!post) notFound();
  // A post lives under its own language only: send /en/blog/<vietnamese-post> to its translation or its real URL.
  if (post.language !== locale) {
    permanentRedirect(post.translation?.language === locale ? postPath(post.translation) : postPath(post));
  }

  const dict = getDictionary(locale);
  const labels = dict.blog;
  const base = (settings.siteUrl || "").replace(/\/$/, "");
  const url = `${base}${postPath(post)}`;
  const headings = getHeadings(post.body);
  const minutes = readingMinutes(post.body);
  const updated = post.updatedAt.slice(0, 10) !== post.publishedAt.slice(0, 10);
  const category = post.category;

  const relatedProjects = post.relatedProjects
    .map((s) => projects.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => !!p);
  const sameLanguage = posts.filter((p) => p.slug !== post.slug && p.language === post.language);
  const relatedPosts = [
    ...sameLanguage.filter((p) => category && p.category?.slug === category.slug),
    ...sameLanguage.filter((p) => !category || p.category?.slug !== category.slug),
  ].slice(0, 3);

  const crumbs = [
    { name: dict.nav.home, url: `${base}/${locale}` },
    { name: labels.title, url: `${base}/${locale}/blog` },
    ...(category ? [{ name: t(category.title, locale), url: `${base}/${locale}/blog/category/${category.slug}` }] : []),
    { name: post.title, url },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: post.title,
        description: post.seoDescription || post.excerpt,
        image: [ogImageUrl(post.cover.url), post.cover.url],
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        inLanguage: post.language === "vi" ? "vi-VN" : "en",
        mainEntityOfPage: url,
        author: { "@type": "Person", name: settings.name, url: `${base}/${locale}/about` },
        publisher: { "@type": "Person", name: settings.name, url: base || undefined },
        articleSection: category ? t(category.title, locale) : undefined,
        keywords: post.tags.join(", ") || undefined,
        wordCount: plainText(post.body).split(/\s+/).filter(Boolean).length,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
      },
    ],
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <header className="container-cine pt-28 md:pt-40">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2 label-mono text-mute">
            <li>
              <Link href={`/${locale}/blog`} className="inline-flex min-h-11 items-center transition-colors hover:text-paper">
                {labels.title}
              </Link>
            </li>
            {category && (
              <>
                <li aria-hidden>/</li>
                <li>
                  <Link
                    href={`/${locale}/blog/category/${category.slug}`}
                    className="inline-flex min-h-11 items-center text-gold transition-colors hover:text-gold-soft"
                  >
                    {t(category.title, locale)}
                  </Link>
                </li>
              </>
            )}
          </ol>
        </nav>
        <h1 className="focus-in mt-4 max-w-5xl font-serif text-[clamp(2.125rem,6vw,5.5rem)] italic leading-[1.06] tracking-tight md:mt-6">
          {post.title}
        </h1>
        <p className="mt-5 max-w-3xl text-mute md:mt-6 md:text-xl">{post.excerpt}</p>
        <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 label-mono text-mute md:mt-8 md:gap-x-6">
          <span>
            {labels.by} <Link href={`/${locale}/about`} className="text-paper hover:text-gold">{settings.name}</Link>
          </span>
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
          {updated && (
            <span>
              {labels.updated} <time dateTime={post.updatedAt}>{formatDate(post.updatedAt, locale)}</time>
            </span>
          )}
          <span>{labels.minRead.replace("{n}", String(minutes))}</span>
        </p>
      </header>

      <figure className="container-cine mt-12 md:mt-16">
        <div className="relative aspect-video overflow-hidden bg-ink-2 md:aspect-[2.39/1]">
          <CoverImage
            image={post.cover}
            alt={post.cover.alt || post.title}
            sizes="(min-width: 1536px) 1440px, 95vw"
            ratio={16 / 9}
            art={[{ media: "(min-width: 768px)", ratio: 2.39 }]}
            loading="eager"
            fetchPriority="high"
          />
        </div>
      </figure>

      <div className="container-cine grid gap-10 py-14 md:py-20 lg:grid-cols-12 lg:gap-8">
        <aside className="lg:col-span-3">
          <div className="space-y-12 lg:sticky lg:top-28">
            <TableOfContents headings={headings} label={labels.toc} />
            <div className="hidden lg:block">
              <ShareLinks url={url} title={post.title} labels={labels} />
            </div>
          </div>
        </aside>

        <div className="min-w-0 lg:col-span-7 lg:col-start-5">
          <PostBody
            body={post.body}
            locale={post.language}
            title={post.title}
            playLabel={dict.project.play}
            galleryLabels={dict.gallery}
          />

          {post.tags.length > 0 && (
            <div className="mt-16 flex flex-wrap items-center gap-2">
              <span className="mr-2 label-mono text-mute">{labels.tags}</span>
              {post.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-line px-3 py-1 text-sm text-mute">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-10 lg:hidden">
            <ShareLinks url={url} title={post.title} labels={labels} />
          </div>

          <section aria-label={labels.author} className="mt-12 flex gap-5 border-t border-line pt-8">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-full bg-ink-2 md:size-20">
              <CoverImage image={settings.portrait} alt="" sizes="80px" ratio={1} />
            </div>
            <div>
              <p className="label-mono text-mute">{labels.author}</p>
              <p className="mt-1 font-serif text-2xl italic">{settings.name}</p>
              <p className="mt-1 text-sm text-gold">{t(settings.roles, locale)}</p>
              <p className="mt-3 text-mute">{t(settings.intro, locale)}</p>
              <div className="mt-3 flex flex-wrap gap-x-8">
                <ArrowLink href={`/${locale}/about`}>{labels.authorAbout}</ArrowLink>
                <ArrowLink href={`/${locale}/contact`}>{labels.authorCta}</ArrowLink>
              </div>
            </div>
          </section>
        </div>
      </div>

      {relatedProjects.length > 0 && (
        <section className="container-cine pb-14 md:pb-28">
          <SectionHeader index="01" label={labels.relatedProjects} />
          <div className="mt-10">
            <ProjectRows projects={relatedProjects} locale={locale} labels={dict.work} feature={false} />
          </div>
        </section>
      )}

      {relatedPosts.length > 0 && (
        <section className="container-cine pb-16 md:pb-36">
          <SectionHeader
            index={relatedProjects.length ? "02" : "01"}
            label={labels.relatedPosts}
            action={<ArrowLink href={`/${locale}/blog`}>{labels.all}</ArrowLink>}
          />
          <ul className="mt-8 grid gap-x-8 gap-y-6 max-sm:divide-y max-sm:divide-line sm:mt-10 sm:grid-cols-2 sm:gap-y-14 lg:grid-cols-3 max-sm:[&>li+li]:pt-6">
            {relatedPosts.map((p) => (
              <li key={p.slug}>
                <PostCard post={p} locale={locale} labels={{ minRead: labels.minRead, languages: labels.languages }} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
