import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { AwardsList, ClientLogo } from "@/components/Recognition";
import { SectionHeader, buttonClass } from "@/components/ui";
import { isLocale, t } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getAwards, getClients, getSettings } from "@/lib/content";
import { focalPoint } from "@/lib/image";
import { pageMetadata } from "@/lib/metadata";
import type { Locale } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await rootLocale()) as Locale;
  const dict = getDictionary(locale);
  const settings = await getSettings();
  return pageMetadata({
    locale,
    path: "/about",
    title: dict.about.title,
    description: t(settings.intro, locale),
    image: settings.portrait,
  });
}

export default async function AboutPage() {
  const locale = await rootLocale();
  if (!isLocale(locale)) return null;
  const dict = getDictionary(locale);
  const [settings, awards, clients] = await Promise.all([getSettings(), getAwards(), getClients()]);
  const awardGroups = [
    { label: dict.about.awards, items: awards.filter((a) => a.kind === "award") },
    { label: dict.about.selections, items: awards.filter((a) => a.kind === "selection") },
    { label: dict.about.press, items: awards.filter((a) => a.kind === "press") },
  ].filter((g) => g.items.length);
  let index = 1;
  const nextIndex = () => String(++index).padStart(2, "0");

  return (
    <>
      <section className="container-cine grid gap-8 pt-24 md:grid-cols-12 md:gap-8 md:pt-40">
        <div className="md:col-span-5">
          {/* sticky wrapper + relative frame: next/image `fill` needs a positioned (non-sticky) parent */}
          <div className="md:sticky md:top-28">
            <div className="relative aspect-square overflow-hidden md:aspect-[4/5]">
              <Image
                src={settings.portrait.url}
                alt={settings.portrait.alt || settings.name}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 768px) 40vw, 95vw"
                style={focalPoint(settings.portrait)}
                className="object-cover"
              />
              <span aria-hidden className="viewfinder absolute inset-3 md:inset-4" />
            </div>
          </div>
        </div>

        <div className="md:col-span-6 md:col-start-7">
          <p className="label-mono text-mute">
            <span className="text-gold">01</span> — Profile
          </p>
          <h1 className="focus-in mt-4 font-display md:mt-6 text-[clamp(3.5rem,9vw,8rem)] leading-[0.9]">
            {settings.name}
          </h1>
          <p className="mt-3 font-serif text-xl italic text-gold md:mt-4 md:text-3xl">{t(settings.roles, locale)}</p>
          <p className="mt-2 label-mono text-mute">{t(settings.location, locale)}</p>

          <div className="mt-8 space-y-5 leading-relaxed text-paper/90 md:mt-12 md:space-y-6 md:text-xl">
            <p className="font-serif text-xl italic leading-snug text-paper md:text-3xl">{t(settings.intro, locale)}</p>
            {settings.bio.map((p, i) => (
              <p key={i}>{t(p, locale)}</p>
            ))}
          </div>

          {settings.stats.length > 0 && (
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-6 md:mt-14 md:gap-6 md:pt-8">
              {settings.stats.map((s) => (
                <div key={s.value + s.label.en}>
                  <dt className="sr-only">{t(s.label, locale)}</dt>
                  <dd className="text-3xl font-light tabular-nums tracking-tight md:text-5xl">{s.value}</dd>
                  <dd aria-hidden className="mt-1 text-xs text-mute md:mt-2 md:text-sm">{t(s.label, locale)}</dd>
                </div>
              ))}
            </dl>
          )}

          <Link href={`/${locale}/contact`} className={`${buttonClass.primary} mt-10 w-full sm:w-auto md:mt-12`}>
            {dict.about.cta}
          </Link>
        </div>
      </section>

      <div className="container-cine space-y-14 py-16 md:space-y-28 md:py-36">
        {awardGroups.map((g) => (
          <section key={g.label}>
            <SectionHeader index={nextIndex()} label={g.label} />
            <div className="mt-4">
              <AwardsList awards={g.items} locale={locale} />
            </div>
          </section>
        ))}

        {clients.length > 0 && (
          <section>
            <SectionHeader index={nextIndex()} label={dict.about.clients} />
            <ul className="mt-8 grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 lg:grid-cols-5">
              {clients.map((c) => (
                <li
                  key={c.name}
                  className="group grid min-h-24 place-items-center border-b border-r border-line p-4 text-center transition-colors duration-300 hover:bg-ink-2 md:min-h-40 md:p-6 [&_img]:max-w-full"
                >
                  <ClientLogo client={c} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
