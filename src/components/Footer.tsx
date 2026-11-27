import Link from "next/link";
import { ArrowUp } from "@phosphor-icons/react/ssr";
import { cacheLife } from "next/cache";
import { getDictionary } from "@/i18n/dictionaries";
import { t } from "@/i18n/config";
import { getSettings } from "@/lib/content";
import type { Locale } from "@/lib/types";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export async function Footer({ locale }: { locale: Locale }) {
  const [settings, dict] = [await getSettings(), getDictionary(locale)];
  const nav = [
    { href: `/${locale}/work`, label: dict.nav.work },
    { href: `/${locale}/shop`, label: dict.nav.shop },
    { href: `/${locale}/blog`, label: dict.nav.blog },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  return (
    // Phones: logo + name on one line, menu in two columns, contacts below —
    // about half the height of the stacked desktop columns.
    <footer className="border-t border-line">
      <div className="container-cine grid gap-x-8 gap-y-10 py-12 md:grid-cols-12 md:gap-y-12 md:py-20">
        <div className="flex items-center gap-4 md:col-span-5 md:block">
          <Logo className="h-7 w-auto shrink-0 text-paper md:mb-6 md:h-8" />
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-[0.2em]">{settings.name}</p>
            <p className="mt-1 font-serif text-base italic text-mute md:mt-2 md:text-xl">{t(settings.roles, locale)}</p>
          </div>
          <p className="mt-6 hidden max-w-sm text-mute md:block">{t(settings.tagline, locale)}</p>
        </div>

        <nav aria-label="Footer" className="md:col-span-3">
          <ul className="grid grid-cols-2 gap-x-6 md:grid-cols-1 md:gap-y-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center text-mute transition-colors hover:text-paper">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4 md:space-y-1">
          {settings.email && (
            <a
              href={`mailto:${settings.email}`}
              className="flex min-h-11 items-center break-all text-base transition-colors hover:text-gold md:text-lg"
            >
              {settings.email}
            </a>
          )}
          {settings.phone && (
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="flex min-h-11 items-center text-mute transition-colors hover:text-paper">
              {settings.phone}
            </a>
          )}
          <SocialLinks socials={settings.socials} className="-ml-3 pt-1 md:pt-2" />
        </div>
      </div>

      <div className="container-cine flex flex-wrap items-center justify-between gap-x-4 border-t border-line py-3 label-mono text-mute md:py-6">
        <p>
          © <CurrentYear /> {settings.name}. {dict.footer.rights}
        </p>
        <a href="#top" className="inline-flex min-h-11 items-center gap-2 transition-colors hover:text-paper">
          {dict.footer.top} <ArrowUp size={14} aria-hidden />
        </a>
      </div>
    </footer>
  );
}
