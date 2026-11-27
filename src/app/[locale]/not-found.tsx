import Link from "next/link";
import { locale as rootLocale } from "next/root-params";
import { buttonClass } from "@/components/ui";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export default async function NotFound() {
  const raw = await rootLocale();
  const locale = isLocale(raw) ? raw : "vi";
  const dict = getDictionary(locale);

  return (
    <section className="container-cine flex min-h-dvh flex-col justify-center py-32">
      <p className="label-mono text-gold">404 · Scene missing</p>
      <h1 className="focus-in mt-6 max-w-4xl font-serif text-[clamp(3rem,9vw,8rem)] italic leading-[0.95]">
        {dict.notFound.title}
      </h1>
      <p className="mt-6 max-w-xl text-lg text-mute">{dict.notFound.text}</p>
      <Link href={`/${locale}`} className={`${buttonClass.primary} mt-10 self-start`}>
        {dict.notFound.back}
      </Link>
    </section>
  );
}
