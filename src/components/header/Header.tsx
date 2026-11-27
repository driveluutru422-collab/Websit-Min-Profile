import { Suspense } from "react";
import { Logo } from "../Logo";
import { getDictionary } from "@/i18n/dictionaries";
import { getSettings } from "@/lib/content";
import type { Locale } from "@/lib/types";
import { SocialLinks } from "../SocialLinks";
import { HeaderShell } from "./HeaderShell";
import { HomeLink } from "./HomeLink";
import { MobileMenu } from "./MobileMenu";
import { ActiveNavList, LangLinks, LanguageSwitch, NavList, type NavItem } from "./NavLinks";

export async function Header({ locale }: { locale: Locale }) {
  const [settings, dict] = [await getSettings(), getDictionary(locale)];
  const items: NavItem[] = [
    { href: `/${locale}/work`, label: dict.nav.work },
    { href: `/${locale}/shop`, label: dict.nav.shop },
    { href: `/${locale}/blog`, label: dict.nav.blog },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  return (
    <HeaderShell>
      <div className="container-cine flex h-16 items-center justify-between gap-6 md:h-20">
        <HomeLink
          href={`/${locale}`}
          label={`Min — ${dict.nav.home}`}
          className="group -ml-2 flex min-h-11 items-center px-2 text-paper transition-colors duration-300 hover:text-gold"
        >
          <Logo className="h-6 w-auto md:h-7" />
        </HomeLink>

        <nav aria-label="Main" className="hidden lg:block">
          <Suspense fallback={<NavList items={items} />}>
            <ActiveNavList items={items} />
          </Suspense>
        </nav>

        <div className="flex items-center gap-1">
          <Suspense fallback={<LangLinks locale={locale} label={dict.nav.switchTo} />}>
            <LanguageSwitch locale={locale} label={dict.nav.switchTo} />
          </Suspense>
          <MobileMenu
            items={items}
            openLabel={dict.nav.menu}
            closeLabel={dict.nav.close}
            footer={
              <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-6">
                <div className="space-y-1 text-sm text-mute">
                  {settings.email && (
                    <a className="block py-1 hover:text-paper" href={`mailto:${settings.email}`}>
                      {settings.email}
                    </a>
                  )}
                  {settings.phone && (
                    <a className="block py-1 hover:text-paper" href={`tel:${settings.phone.replace(/\s/g, "")}`}>
                      {settings.phone}
                    </a>
                  )}
                </div>
                <SocialLinks socials={settings.socials} />
              </div>
            }
          />
        </div>
      </div>
    </HeaderShell>
  );
}
