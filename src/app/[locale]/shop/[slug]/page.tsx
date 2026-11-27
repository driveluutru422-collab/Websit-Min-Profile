import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { Suspense } from "react";
import { ArrowLeft, Check } from "@phosphor-icons/react/ssr";
import { CoverImage } from "@/components/CoverImage";
import { Gallery } from "@/components/Gallery";
import { MobileBuyBar } from "@/components/shop/MobileBuyBar";
import { ZaloButton } from "@/components/ui";
import { VideoEmbed } from "@/components/VideoEmbed";
import { formatPrice, t } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getProduct, getProducts, getSettings } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import type { Locale } from "@/lib/types";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = (await rootLocale()) as Locale;
  const product = await getProduct(slug);
  if (!product) return {};
  return pageMetadata({
    locale,
    path: `/shop/${slug}`,
    title: t(product.title, locale),
    description: t(product.tagline, locale),
    image: product.image,
  });
}

export default function ProductPage({ params }: PageProps<"/[locale]/shop/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = (await rootLocale()) as Locale;
  const [product, settings] = await Promise.all([getProduct(slug), getSettings()]);
  if (!product) notFound();

  const dict = getDictionary(locale);
  const title = t(product.title, locale);
  const zalo = product.zaloUrl || settings.zaloUrl;
  const saving = product.compareAtPrice ? product.compareAtPrice - product.price : 0;
  const price = formatPrice(product.price, locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: title,
    description: t(product.tagline, locale),
    image: product.image.url,
    brand: { "@type": "Person", name: settings.name },
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "VND",
      availability: "https://schema.org/InStock",
      url: settings.siteUrl ? `${settings.siteUrl.replace(/\/$/, "")}/${locale}/shop/${slug}` : undefined,
    },
  };

  return (
    <article className="container-cine pb-24 pt-28 md:pb-36 md:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <Link
        href={`/${locale}/shop`}
        className="inline-flex min-h-11 items-center gap-2 label-mono text-mute transition-colors hover:text-paper"
      >
        <ArrowLeft size={14} aria-hidden /> {dict.shop.back}
      </Link>

      {/* Source order = phone order: image, purchase panel, then the long details.
          From lg the panel moves to a sticky right column beside both. */}
      <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-x-16">
        <div className="lg:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden bg-ink-2">
            <CoverImage
              image={product.image}
              alt={product.image.alt || title}
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1024px) 55vw, 95vw"
              ratio={4 / 3}
            />
            <span aria-hidden className="viewfinder absolute inset-4" />
          </div>
        </div>

        <aside className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
          <div className="border border-line bg-ink-2 p-6 md:p-8 lg:sticky lg:top-28">
            <p className="label-mono text-mute">{product.kind === "lut" ? dict.shop.luts : dict.shop.courses}</p>
            <h1 className="mt-3 font-serif text-4xl italic leading-tight md:text-5xl">{title}</h1>
            <p className="mt-4 text-mute">{t(product.tagline, locale)}</p>

            <p className="mt-8 flex flex-wrap items-baseline gap-x-3 tabular-nums">
              <span className="text-3xl font-semibold">{price}</span>
              {product.compareAtPrice && (
                <>
                  <s className="text-mute">{formatPrice(product.compareAtPrice, locale)}</s>
                  <span className="label-mono text-gold">
                    {dict.shop.save} {formatPrice(saving, locale)}
                  </span>
                </>
              )}
            </p>

            {product.features.length > 0 && (
              <div className="mt-8 border-t border-line pt-6">
                <h2 className="label-mono text-mute">{dict.shop.includes}</h2>
                <ul className="mt-4 space-y-3">
                  {product.features.map((f, i) => (
                    <li key={i} className="flex gap-3">
                      <Check size={18} aria-hidden className="mt-0.5 shrink-0 text-gold" />
                      <span>{t(f, locale)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div id="buy-panel" className="mt-8">
              <ZaloButton href={zalo} label={dict.shop.buy} className="w-full" />
            </div>
            <p className="mt-4 text-sm text-mute">{dict.shop.note}</p>
          </div>
        </aside>

        <div className="lg:col-span-7">
          <div className="space-y-5 text-lg leading-relaxed text-paper/90">
            {product.description.map((p, i) => (
              <p key={i}>{t(p, locale)}</p>
            ))}
          </div>

          {product.curriculum.length > 0 && (
            <section className="mt-14">
              <h2 className="label-mono text-mute">{dict.shop.curriculum}</h2>
              <ol className="mt-4 divide-y divide-line border-y border-line">
                {product.curriculum.map((item, i) => (
                  <li key={i} className="grid grid-cols-[3rem_1fr] gap-4 py-4">
                    <span className="label-mono tabular-nums text-gold">{String(i + 1).padStart(2, "0")}</span>
                    <span>{t(item.title, locale)}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {product.video && (
            <section className="mt-14">
              <h2 className="mb-4 label-mono text-mute">{dict.shop.preview}</h2>
              <div className={product.video.vertical ? "mx-auto max-w-[420px]" : undefined}>
                <VideoEmbed
                  video={product.video}
                  title={title}
                  playLabel={dict.project.play}
                  sizes={product.video.vertical ? "420px" : "(min-width: 1024px) 55vw, 95vw"}
                />
              </div>
            </section>
          )}

          {product.gallery.length > 0 && (
            <section className="mt-14">
              <Gallery
                images={product.gallery}
                labels={dict.gallery}
                layout="frames"
                wideSizes="(min-width: 1024px) 55vw, 95vw"
                halfSizes="(min-width: 1024px) 28vw, (min-width: 768px) 48vw, 95vw"
              />
            </section>
          )}
        </div>
      </div>

      <MobileBuyBar targetId="buy-panel" title={title} price={price} href={zalo} label={dict.shop.buy} />
    </article>
  );
}
