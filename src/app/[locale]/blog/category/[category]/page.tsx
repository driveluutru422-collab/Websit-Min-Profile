import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { Suspense } from "react";
import { BlogListing } from "@/components/blog/BlogListing";
import { PageIntro } from "@/components/ui";
import { t } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getPostCategories, getPosts } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import type { Locale } from "@/lib/types";

export async function generateStaticParams() {
  const categories = await getPostCategories();
  return categories.length ? categories.map((c) => ({ category: c.slug })) : [{ category: "__placeholder__" }];
}

async function load(slug: string) {
  const [categories, posts] = await Promise.all([getPostCategories(), getPosts()]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) return null;
  const used = categories.filter((c) => posts.some((p) => p.category?.slug === c.slug));
  return { category, used, posts: posts.filter((p) => p.category?.slug === slug) };
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/category/[category]">): Promise<Metadata> {
  const { category: slug } = await params;
  const locale = (await rootLocale()) as Locale;
  const data = await load(slug);
  if (!data) return {};
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: `/blog/category/${slug}`,
    title: `${t(data.category.title, locale)} — ${dict.blog.title}`,
    description: data.category.description ? t(data.category.description, locale) : dict.blog.intro,
    image: data.posts[0]?.cover,
    rss: `/${locale}/blog/rss.xml`,
  });
}

export default function CategoryPage({ params }: PageProps<"/[locale]/blog/category/[category]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const locale = (await rootLocale()) as Locale;
  const data = await load(slug);
  if (!data) notFound();
  const dict = getDictionary(locale);

  return (
    <>
      <PageIntro
        index="03"
        label={`${dict.blog.title} / ${dict.blog.categories}`}
        title={t(data.category.title, locale)}
        intro={data.category.description ? t(data.category.description, locale) : undefined}
      />
      <BlogListing
        posts={data.posts}
        categories={data.used}
        active={slug}
        locale={locale}
        labels={dict.blog}
        featureFirst={false}
      />
    </>
  );
}
