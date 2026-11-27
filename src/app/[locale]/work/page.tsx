import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { Suspense } from "react";
import { PageIntro } from "@/components/ui";
import { WorkGrid, WorkGridView } from "@/components/work/WorkGrid";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getProjects } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import type { Locale } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await rootLocale()) as Locale;
  const dict = getDictionary(locale);
  const projects = await getProjects();
  return pageMetadata({
    locale,
    path: "/work",
    title: dict.work.title,
    description: dict.work.intro,
    image: projects[0]?.cover,
  });
}

export default async function WorkPage() {
  const locale = await rootLocale();
  if (!isLocale(locale)) return null;
  const dict = getDictionary(locale);
  const projects = await getProjects();

  return (
    <>
      <PageIntro index="01" label="Filmography" title={dict.work.title} intro={dict.work.intro} />
      <section className="container-cine pb-24 pt-16 md:pb-36 md:pt-24">
        {/* The fallback is the full, unfiltered grid, so it is in the static HTML. */}
        <Suspense
          fallback={<WorkGridView projects={projects} locale={locale} labels={dict.work} role="all" category="all" />}
        >
          <WorkGrid projects={projects} locale={locale} labels={dict.work} />
        </Suspense>
      </section>
    </>
  );
}
