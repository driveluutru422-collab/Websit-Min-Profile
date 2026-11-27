import type { Metadata } from "next";
import { locales, ogLocale } from "@/i18n/config";
import { getSettings } from "./content";
import type { ImageAsset, Locale } from "./types";

/** Per-page metadata with canonical URL, hreflang alternates and Open Graph. */
export async function pageMetadata({
  locale,
  path,
  title,
  absolute = false,
  description,
  image,
  rss,
}: {
  locale: Locale;
  /** Path after the locale, e.g. "/work" or "" for home. */
  path: string;
  /** Page title; the layout's template appends the site name. */
  title: string;
  /** true for the home page: use `title` as-is, without the template. */
  absolute?: boolean;
  description?: string;
  image?: ImageAsset;
  /** Advertise an RSS feed (<link rel="alternate" type="application/rss+xml">). */
  rss?: string;
}): Promise<Metadata> {
  const { name: siteName } = await getSettings();
  const socialTitle = absolute || !siteName ? title : `${title} — ${siteName}`;
  const languages = Object.fromEntries(locales.map((l) => [l, `/${l}${path}`]));
  // Always set every title: a page's openGraph/twitter objects replace the layout's
  // entirely, so leaving one out would publish the page without og:title.
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { ...languages, "x-default": `/vi${path}` },
      ...(rss ? { types: { "application/rss+xml": rss } } : {}),
    },
    openGraph: {
      title: socialTitle,
      description,
      siteName,
      locale: ogLocale[locale],
      type: "website",
      url: `/${locale}${path}`,
      ...(image
        ? { images: [{ url: ogImageUrl(image.url), width: 1200, height: 630, alt: image.alt }] }
        : {}),
    },
    twitter: { card: "summary_large_image", title: socialTitle, description },
  };
}

/** 1200×630 crop for social previews (Sanity and Unsplash both support it). */
export function ogImageUrl(src: string) {
  if (src.startsWith("https://cdn.sanity.io/") || src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", "1200");
    url.searchParams.set("h", "630");
    url.searchParams.set("fit", "crop");
    url.searchParams.delete("ar");
    url.searchParams.set("auto", "format");
    return url.toString();
  }
  return src;
}
