import { Plus } from "@phosphor-icons/react/ssr";
import { t } from "@/i18n/config";
import type { Credit, Locale } from "@/lib/types";

/** How many crew positions are always shown; the rest fold into one line. */
const MAIN_CREDITS = 6;

function CreditList({ credits, locale }: { credits: Credit[]; locale: Locale }) {
  return (
    // two columns on phones too: crew lists are short label/name pairs
    <dl className="grid grid-cols-2 gap-x-5 md:gap-x-8">
      {credits.map((c, i) => (
        <div key={i} className="min-w-0 border-t border-line py-3 md:py-3.5">
          <dt className="label-mono text-mute max-md:text-[0.6875rem]">{t(c.role, locale)}</dt>
          <dd className="mt-1 break-words text-[0.9375rem] md:mt-1.5 md:text-base">{c.names.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Crew list. The first positions (in the order set in the CMS) are always
 * visible; any others sit behind a native <details> row — "Các vị trí còn lại"
 * — so a 30-line crew list doesn't bury the page. Works without JavaScript.
 */
export function Credits({
  credits,
  locale,
  title,
  moreLabel,
}: {
  credits: Credit[];
  locale: Locale;
  title: string;
  /** e.g. "Các vị trí còn lại ({n})" */
  moreLabel: string;
}) {
  if (!credits.length) return null;
  const main = credits.slice(0, MAIN_CREDITS);
  const rest = credits.slice(MAIN_CREDITS);

  return (
    <section className="mt-12 md:mt-16">
      <h2 className="label-mono text-mute">{title}</h2>
      <div className="mt-4 border-b border-line">
        <CreditList credits={main} locale={locale} />
        {rest.length > 0 && (
          <details className="credits-more group border-t border-line">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 label-mono text-gold transition-colors hover:text-gold-soft [&::-webkit-details-marker]:hidden">
              {moreLabel.replace("{n}", String(rest.length))}
              <Plus
                size={16}
                aria-hidden
                className="shrink-0 transition-transform duration-300 ease-(--ease-cine) group-open:rotate-45"
              />
            </summary>
            <CreditList credits={rest} locale={locale} />
          </details>
        )}
      </div>
    </section>
  );
}
