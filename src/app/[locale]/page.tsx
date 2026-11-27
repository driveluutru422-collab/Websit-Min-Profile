import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { Hero } from "@/components/home/Hero";
import { AwardsList, ClientsMarquee } from "@/components/Recognition";
import { ProductCard } from "@/components/shop/ProductCard";
import { ArrowLink, SectionHeader, ZaloButton, buttonClass } from "@/components/ui";
import { ProjectRows } from "@/components/work/ProjectRows";
import { isLocale, t } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getAwards, getClients, getProducts, getProjects, getSettings } from "@/lib/content";
import { focalPoint } from "@/lib/image";
import { pageMetadata } from "@/lib/metadata";
import type { Locale } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await rootLocale()) as Locale;
  const settings = await getSettings();
  return pageMetadata({
    locale,
    path: "",
    title: `${settings.name} — ${t(settings.roles, locale)}`,
    absolute: true,
    description: t(settings.intro, locale),
    image: settings.heroImages[0] ?? settings.portrait,
  });
}

// Featured work: a 2.39:1 opener, then two full rows (two films each, or a film
// beside vertical TikToks) — five projects fill the layout without a gap.
const FEATURED_COUNT = 5;

export default async function HomePage() {
  const locale = await rootLocale();
  if (!isLocale(locale)) return null;
  const dict = getDictionary(locale);
  const [settings, projects, clients, awards, products] = await Promise.all([
    getSettings(),
    getProjects(),
    getClients(),
    getAwards(),
    getProducts(),
  ]);

  const featured = (projects.some((p) => p.featured) ? projects.filter((p) => p.featured) : projects).slice(
    0,
    FEATURED_COUNT,
  );
  const shopPicks = [
    ...products.filter((p) => p.kind === "lut").slice(0, 2),
    ...products.filter((p) => p.kind === "course").slice(0, 1),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: settings.name,
    jobTitle: t(settings.roles, locale),
    description: t(settings.intro, locale),
    email: settings.email || undefined,
    telephone: settings.phone || undefined,
    url: settings.siteUrl || undefined,
    image: settings.portrait.url,
    sameAs: Object.values(settings.socials).filter(Boolean),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <Hero locale={locale} />

      {/* ---------------------------------------------------------- selected work */}
      {featured.length > 0 && (
        <section id="work" className="container-cine scroll-mt-24 py-16 md:py-36">
          <SectionHeader
            index="01"
            label={dict.home.selectedWork}
            action={<ArrowLink href={`/${locale}/work`}>{dict.home.allProjects}</ArrowLink>}
          />
          <div className="mt-10 md:mt-16">
            {/* phones: three projects, then straight to the full list */}
            <ProjectRows projects={featured} locale={locale} labels={dict.work} mobileLimit={3} />
          </div>
          <Link href={`/${locale}/work`} className={`${buttonClass.secondary} mt-10 w-full md:hidden`}>
            {dict.home.allProjects}
          </Link>
        </section>
      )}

      {/* ---------------------------------------------------------- about */}
      {/* Phones: the portrait shrinks to a small frame beside the heading instead of a full screen of photo. */}
      <section className="border-y border-line bg-ink-2">
        <div className="container-cine grid grid-cols-[5.5rem_1fr] items-center gap-x-5 gap-y-8 py-16 md:grid-cols-12 md:items-start md:gap-8 md:py-36">
          <div className="md:col-span-5 md:row-span-2">
            <div className="matte relative aspect-[4/5] overflow-hidden">
              <Image
                src={settings.portrait.url}
                alt={settings.portrait.alt || settings.name}
                fill
                sizes="(min-width: 768px) 40vw, 88px"
                style={focalPoint(settings.portrait)}
                className="object-cover grayscale-[35%]"
              />
              <span aria-hidden className="viewfinder absolute inset-4 max-md:hidden" />
            </div>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <p className="label-mono text-mute">
              <span className="text-gold">02</span> — {dict.home.aboutLabel}
            </p>
            <p className="mt-2 font-serif text-xl italic md:hidden">{settings.name}</p>
          </div>
          <div className="col-span-2 flex flex-col md:col-span-6 md:col-start-7">
            <p className="font-serif text-xl italic leading-snug md:text-3xl xl:text-4xl">{t(settings.intro, locale)}</p>
            {settings.stats.length > 0 && (
              <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-6 md:mt-12 md:gap-6 md:pt-8">
                {settings.stats.map((s) => (
                  <div key={s.value + s.label.en}>
                    <dt className="sr-only">{t(s.label, locale)}</dt>
                    <dd className="text-3xl font-light tabular-nums tracking-tight md:text-6xl">{s.value}</dd>
                    <dd aria-hidden className="mt-1 text-xs text-mute md:mt-2 md:text-sm">{t(s.label, locale)}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-6 md:mt-10">
              <ArrowLink href={`/${locale}/about`}>{dict.home.aboutCta}</ArrowLink>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- clients */}
      {clients.length > 0 && (
        <section className="py-14 md:py-28">
          <div className="container-cine mb-6 md:mb-10">
            <SectionHeader index="03" label={dict.home.clients} />
          </div>
          <ClientsMarquee clients={clients} label={dict.home.clients} />
        </section>
      )}

      {/* ---------------------------------------------------------- awards */}
      {awards.length > 0 && (
        <section className="container-cine pb-16 md:pb-36">
          <SectionHeader
            index="04"
            label={dict.home.recognition}
            action={<ArrowLink href={`/${locale}/about`}>{dict.home.allAwards}</ArrowLink>}
          />
          <div className="mt-4">
            <AwardsList awards={awards.slice(0, 5)} locale={locale} mobileLimit={3} />
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------- shop */}
      {shopPicks.length > 0 && (
        <section className="container-cine pb-16 md:pb-36">
          <SectionHeader
            index="05"
            label={dict.home.shopLabel}
            action={<ArrowLink href={`/${locale}/shop`}>{dict.home.shopCta}</ArrowLink>}
          />
          <h2 className="mt-8 max-w-3xl font-serif text-3xl italic leading-tight md:mt-10 md:text-6xl">{dict.home.shopTitle}</h2>
          <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6 md:mt-12 lg:grid-cols-3">
            {shopPicks.map((p) => (
              <li key={p.slug}>
                <ProductCard product={p} locale={locale} labels={dict.shop} zaloUrl={settings.zaloUrl} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ---------------------------------------------------------- CTA */}
      <section className="relative overflow-hidden border-t border-line">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgb(217_165_74/0.16),transparent_60%)]" />
        <div className="container-cine relative py-20 text-center md:py-44">
          <p className="label-mono text-gold">{dict.home.ctaLabel}</p>
          <h2 className="mx-auto mt-6 max-w-5xl font-serif text-[clamp(2.25rem,7vw,6.5rem)] italic leading-[1.02]">
            {dict.home.ctaTitle}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-mute md:mt-6 md:text-lg">{dict.home.ctaText}</p>
          {settings.email && (
            <a
              href={`mailto:${settings.email}`}
              className="mt-8 inline-block break-all text-xl underline decoration-line-strong decoration-1 underline-offset-[10px] transition-colors hover:text-gold hover:decoration-gold md:mt-10 md:text-4xl"
            >
              {settings.email}
            </a>
          )}
          {/* phones: two equal, thumb-sized buttons side by side */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-4 md:mt-12">
            <Link href={`/${locale}/contact`} className={buttonClass.primary}>
              {dict.home.ctaButton}
            </Link>
            <ZaloButton href={settings.zaloUrl} label="Zalo" variant="secondary" />
          </div>
        </div>
      </section>
    </>
  );
}
