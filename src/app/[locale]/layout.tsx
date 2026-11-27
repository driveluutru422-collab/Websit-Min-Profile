import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono, Newsreader } from "next/font/google";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { Suspense } from "react";
import { CursorLight } from "@/components/CursorLight";
import { QuickContact } from "@/components/QuickContact";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/header/Header";
import { isLocale, locales, ogLocale, t } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getSettings } from "@/lib/content";
import { indexingAllowed } from "@/lib/sanity";
import { ogImageUrl } from "@/lib/metadata";
import "../globals.css";

// Variable fonts: one file per subset covers every weight (and Archivo's width axis).
// Vietnamese text needs three subsets: latin, latin-ext (Ă, Đ, Ơ, Ư…) and
// vietnamese (ạ, ễ, ộ…) — all preloaded so the header and hero name render in one pass.
const archivo = Archivo({
  subsets: ["latin", "latin-ext", "vietnamese"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});
// Only the italic is used on the site. (The optical-size axis would double the
// download — ~265 KB for three subsets — for a barely visible refinement.)
const newsreader = Newsreader({
  subsets: ["latin", "vietnamese"],
  style: ["italic"],
  variable: "--font-newsreader",
  display: "swap",
});
// Small labels only: not preloaded, so it never competes with the hero image.
const mono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  variable: "--font-jetbrains",
  display: "swap",
  preload: false,
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  if (!isLocale(locale)) return {};
  const settings = await getSettings();
  const title = `${settings.name} — ${t(settings.roles, locale)}`;
  const description = t(settings.tagline, locale);
  const cover = settings.heroImages[0] ?? settings.portrait;
  return {
    metadataBase: settings.siteUrl ? new URL(settings.siteUrl) : undefined,
    title: { default: title, template: `%s — ${settings.name}` },
    description,
    applicationName: settings.name,
    openGraph: {
      siteName: settings.name,
      title,
      description,
      locale: ogLocale[locale],
      type: "website",
      images: cover ? [{ url: ogImageUrl(cover.url), width: 1200, height: 630 }] : [],
    },
    twitter: { card: "summary_large_image" },
    // sample content (no CMS yet): keep every page out of search results
    robots: indexingAllowed ? undefined : { index: false, follow: false },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await rootLocale();
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const settings = await getSettings();

  return (
    <html
      lang={locale}
      id="top"
      data-scroll-behavior="smooth"
      className={`${archivo.variable} ${newsreader.variable} ${mono.variable} antialiased`}
    >
      <body>
        <a
          href="#main"
          className="sr-only z-50 rounded bg-gold px-4 py-3 font-medium text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {dict.nav.skip}
        </a>
        <Header locale={locale} />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer locale={locale} />
        <CursorLight labels={dict.cursor} />
        {/* usePathname needs a Suspense boundary under Cache Components; nothing to show meanwhile */}
        <Suspense fallback={null}>
          <QuickContact href={settings.zaloUrl} label={dict.nav.zalo} />
        </Suspense>
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
