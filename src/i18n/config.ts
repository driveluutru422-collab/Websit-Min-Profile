import type { L10n, Locale } from "@/lib/types";

export const locales: Locale[] = ["vi", "en"];
export const defaultLocale: Locale = "vi";

export const isLocale = (value: string): value is Locale =>
  (locales as string[]).includes(value);

/** Pick the right language from a bilingual field, falling back to Vietnamese. */
export const t = (text: L10n | undefined, locale: Locale): string =>
  text ? text[locale] || text.vi || text.en || "" : "";

export const htmlLang: Record<Locale, string> = { vi: "vi", en: "en" };
export const ogLocale: Record<Locale, string> = { vi: "vi_VN", en: "en_US" };

export function formatPrice(vnd: number, locale: Locale) {
  return locale === "vi"
    ? `${new Intl.NumberFormat("vi-VN").format(vnd)}₫`
    : `${new Intl.NumberFormat("en-US").format(vnd)} VND`;
}
