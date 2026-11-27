import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { ProductCard } from "@/components/shop/ProductCard";
import { PageIntro, SectionHeader, ZaloButton } from "@/components/ui";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getProducts, getSettings } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import type { Locale } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await rootLocale()) as Locale;
  const dict = getDictionary(locale);
  const products = await getProducts();
  return pageMetadata({
    locale,
    path: "/shop",
    title: dict.shop.title,
    description: dict.shop.intro,
    image: products[0]?.image,
  });
}

export default async function ShopPage() {
  const locale = await rootLocale();
  if (!isLocale(locale)) return null;
  const dict = getDictionary(locale);
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  const groups = [
    { key: "lut", title: dict.shop.luts, items: products.filter((p) => p.kind === "lut") },
    { key: "course", title: dict.shop.courses, items: products.filter((p) => p.kind === "course") },
  ].filter((g) => g.items.length);

  return (
    <>
      <PageIntro index="02" label="Store" title={dict.shop.title} intro={dict.shop.intro} />

      {groups.map((group, gi) => (
        <section key={group.key} className="container-cine pt-12 md:pt-24">
          <SectionHeader index={String(gi + 1).padStart(2, "0")} label={group.title} />
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {group.items.map((p) => (
              <li key={p.slug}>
                <ProductCard product={p} locale={locale} labels={dict.shop} zaloUrl={settings.zaloUrl} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="container-cine py-16 md:py-36">
        <div className="grid gap-6 border border-line bg-ink-2 p-5 md:grid-cols-12 md:gap-10 md:p-12">
          <div className="md:col-span-4">
            <h2 className="font-serif text-2xl italic md:text-4xl">{dict.shop.howTitle}</h2>
            <p className="mt-2 text-sm text-mute md:mt-4">{dict.shop.note}</p>
          </div>
          {/* phones: compact numbered rows; desktop: three columns */}
          <ol className="grid gap-3 md:col-span-8 md:grid-cols-3 md:gap-6">
            {dict.shop.how.map((step, i) => (
              <li key={i} className="grid grid-cols-[2.25rem_1fr] border-t border-line pt-3 md:block md:pt-4">
                <p className="label-mono text-gold">{String(i + 1).padStart(2, "0")}</p>
                <p className="md:mt-3">{step}</p>
              </li>
            ))}
          </ol>
          <div className="md:col-span-12">
            <ZaloButton href={settings.zaloUrl} label={dict.shop.buy} className="w-full sm:w-auto" />
          </div>
        </div>
      </section>
    </>
  );
}
