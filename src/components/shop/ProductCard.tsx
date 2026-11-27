import Link from "next/link";
import { ChatCircleDots } from "@phosphor-icons/react/ssr";
import { formatPrice, t } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale, Product } from "@/lib/types";
import { CoverImage } from "../CoverImage";
import { ZaloButton } from "../ui";

/**
 * Product card. Phones get a compact row — small portrait image on the left,
 * name, two-line tagline and price on the right, a round Zalo button — so a
 * list of six products fits in about one screen instead of three.
 * From 640px up it is the full vertical card.
 */
export function ProductCard({
  product,
  locale,
  labels,
  zaloUrl,
}: {
  product: Product;
  locale: Locale;
  labels: Dictionary["shop"];
  zaloUrl: string;
}) {
  const href = `/${locale}/shop/${product.slug}`;
  const zalo = product.zaloUrl || zaloUrl;
  const title = t(product.title, locale);
  const badge = product.badge ? t(product.badge, locale) : undefined;

  return (
    <article className="group relative flex h-full border border-line bg-ink-2 transition-colors duration-300 hover:border-line-strong sm:flex-col">
      <div className="matte relative aspect-[4/5] w-28 shrink-0 overflow-hidden sm:aspect-[4/3] sm:w-auto">
        <CoverImage
          image={product.image}
          alt={product.image.alt || title}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 112px"
          ratio={4 / 3}
          art={[{ media: "(max-width: 639px)", ratio: 4 / 5 }]}
          className="transition-transform duration-[1200ms] ease-(--ease-cine) group-hover:scale-[1.04]"
        />
        {badge && (
          <span className="absolute left-4 top-4 bg-gold px-2.5 py-1 label-mono text-ink max-sm:hidden">{badge}</span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5 md:p-6">
        <p className="label-mono text-mute">
          {product.kind === "lut" ? labels.luts : labels.courses}
          {badge && <span className="text-gold sm:hidden"> · {badge}</span>}
        </p>
        <h3 className="mt-1 font-serif text-xl italic leading-tight sm:mt-2 sm:text-2xl">
          {/* stretched link: the whole card opens the detail page */}
          <Link href={href} data-cursor="view" className="after:absolute after:inset-0 hover:text-gold">
            {title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-mute sm:mt-2 sm:line-clamp-none">{t(product.tagline, locale)}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3 sm:flex-wrap sm:items-end sm:gap-4 sm:pt-6">
          <p className="min-w-0 tabular-nums">
            <span className="font-semibold sm:text-xl">{formatPrice(product.price, locale)}</span>
            {product.compareAtPrice && (
              // phones: the old price sits under the new one so the row never crowds the button
              <s className="block text-xs text-mute sm:ml-2 sm:inline sm:text-sm">{formatPrice(product.compareAtPrice, locale)}</s>
            )}
          </p>
          <ZaloButton href={zalo} label={labels.buy} size="sm" className="relative z-10 max-sm:hidden" />
          {zalo && (
            <a
              href={zalo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${labels.buy}: ${title}`}
              className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full bg-gold text-ink sm:hidden"
            >
              <ChatCircleDots size={20} weight="fill" aria-hidden />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
