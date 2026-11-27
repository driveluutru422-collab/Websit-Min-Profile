import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { ChatCircleDots, EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react/ssr";
import { ContactForm } from "@/components/ContactForm";
import { SocialLinks } from "@/components/SocialLinks";
import { PageIntro } from "@/components/ui";
import { isLocale, t } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getSettings } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import type { Locale } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await rootLocale()) as Locale;
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/contact", title: dict.contact.title, description: dict.contact.intro });
}

export default async function ContactPage() {
  const locale = await rootLocale();
  if (!isLocale(locale)) return null;
  const dict = getDictionary(locale);
  const settings = await getSettings();

  // Zalo first: it is how most clients in Vietnam reach out, especially on a phone.
  const direct = [
    settings.zaloUrl && { Icon: ChatCircleDots, label: "Zalo", value: settings.zaloUrl.replace(/^https?:\/\//, ""), href: settings.zaloUrl, external: true },
    settings.phone && { Icon: Phone, label: dict.contact.form.phone, value: settings.phone, href: `tel:${settings.phone.replace(/\s/g, "")}` },
    settings.email && { Icon: EnvelopeSimple, label: dict.contact.form.email, value: settings.email, href: `mailto:${settings.email}` },
  ].filter(Boolean) as { Icon: typeof Phone; label: string; value: string; href: string; external?: boolean }[];

  // Source order = phone order: one-tap contacts, then the form, then location/socials.
  // From lg the contacts and the extras share the right column beside the form.
  return (
    <>
      <PageIntro index="05" label="Get in touch" title={dict.contact.title} intro={dict.contact.intro} />

      <section className="container-cine grid gap-12 pb-16 pt-10 md:pb-36 md:pt-24 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-12">
        <div className="lg:col-span-4 lg:col-start-9 lg:row-start-1">
          <h2 className="label-mono text-mute">{dict.contact.direct}</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {direct.map(({ Icon, label, value, href, external }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex min-h-16 items-center gap-4 py-3"
                >
                  <Icon size={22} aria-hidden className="shrink-0 text-gold" />
                  <span className="min-w-0">
                    <span className="block label-mono text-mute">{label}</span>
                    <span className="block break-words text-lg transition-colors group-hover:text-gold">{value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7 lg:row-span-2 lg:row-start-1">
          <ContactForm labels={dict.contact.form} locale={locale} />
        </div>

        <aside className="grid gap-8 sm:grid-cols-2 lg:col-span-4 lg:col-start-9 lg:row-start-2 lg:grid-cols-1 lg:gap-12 lg:self-start">
          <div>
            <h2 className="label-mono text-mute">{dict.contact.based}</h2>
            <p className="mt-3 flex items-center gap-3 text-lg">
              <MapPin size={22} aria-hidden className="text-gold" />
              {t(settings.location, locale)}
            </p>
          </div>

          <div>
            <h2 className="label-mono text-mute">{dict.contact.follow}</h2>
            <SocialLinks socials={settings.socials} className="-ml-3 mt-2" />
          </div>
        </aside>
      </section>
    </>
  );
}
