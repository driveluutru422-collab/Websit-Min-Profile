import Image from "next/image";
import { t } from "@/i18n/config";
import type { Award, Client, Locale } from "@/lib/types";

export function AwardsList({
  awards,
  locale,
  mobileLimit,
}: {
  awards: Award[];
  locale: Locale;
  /** On phones list only the first N (the full list lives on the About page). */
  mobileLimit?: number;
}) {
  if (!awards.length) return null;
  return (
    <ul className="divide-y divide-line border-y border-line">
      {awards.map((a, i) => (
        <li
          key={`${a.year}-${i}`}
          className={`group grid grid-cols-[3.5rem_1fr] gap-x-4 gap-y-1 py-5 md:grid-cols-[6rem_1.2fr_1fr_auto] md:items-baseline md:gap-x-6 md:py-6 ${
            mobileLimit !== undefined && i >= mobileLimit ? "max-md:hidden" : ""
          }`}
        >
          <p className="label-mono tabular-nums text-gold">{a.year}</p>
          <p className="font-serif text-xl italic transition-transform duration-500 ease-(--ease-cine) md:text-2xl md:group-hover:translate-x-2">
            {t(a.title, locale)}
          </p>
          <p className="col-start-2 text-mute md:col-start-auto">
            {a.url ? (
              <a href={a.url} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-paper hover:underline">
                {a.event}
              </a>
            ) : (
              a.event
            )}
          </p>
          {a.project && <p className="col-start-2 label-mono text-mute md:col-start-auto md:text-right">{a.project}</p>}
        </li>
      ))}
    </ul>
  );
}

const isSvg = (url: string) => /\.svg($|\?)/i.test(url);

/**
 * Logos come in every shape. Sizing them to the same *area* (not the same
 * height) gives them equal visual weight: long wordmarks get shorter, square
 * marks taller, nothing dominates the row.
 */
function logoBox(w: number, h: number, scale: number) {
  const ratio = w > 0 && h > 0 ? w / h : 3;
  const height = Math.min(64, Math.max(22, Math.sqrt(3200 / ratio))) * scale;
  const width = Math.min(176 * scale, height * ratio);
  return { width: Math.round(width), height: Math.round(width / ratio) };
}

/** A client's logo (white silhouette by default) or, until one is uploaded, the name set in type. */
export function ClientLogo({
  client,
  scale = 1,
  decorative = false,
}: {
  client: Client;
  scale?: number;
  /** true for duplicated marquee items that screen readers should skip. */
  decorative?: boolean;
}) {
  if (!client.logo) {
    return (
      <span className="font-display text-2xl uppercase leading-none tracking-wide text-paper/75 transition-colors duration-300 group-hover:text-paper">
        {client.name}
      </span>
    );
  }
  const { width, height } = logoBox(client.logo.width, client.logo.height, scale);
  return (
    <Image
      src={client.logo.url}
      alt={decorative ? "" : client.name}
      width={width}
      height={height}
      unoptimized={isSvg(client.logo.url)}
      style={{ width, height }}
      className={`object-contain opacity-70 transition-opacity duration-300 group-hover:opacity-100 ${
        client.logoStyle === "original" ? "" : "brightness-0 invert"
      }`}
    />
  );
}

/** Infinite marquee of client logos (or names). Pauses on hover and focus. */
export function ClientsMarquee({ clients, label }: { clients: Client[]; label: string }) {
  if (!clients.length) return null;
  const row = (dupe: boolean) =>
    clients.map((c, i) => (
      <li
        key={`${dupe ? "d" : "o"}-${i}`}
        aria-hidden={dupe || undefined}
        className={`group flex shrink-0 items-center px-8 md:px-12 ${dupe ? "marquee-dupe" : ""}`}
      >
        <ClientLogo client={c} scale={1.2} decorative={dupe} />
      </li>
    ));

  return (
    <div className="marquee overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]" role="region" aria-label={label}>
      <ul className="marquee-track flex h-24 w-max animate-marquee items-center">
        {row(false)}
        {row(true)}
      </ul>
    </div>
  );
}
