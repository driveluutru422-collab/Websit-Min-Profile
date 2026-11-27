import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/ssr";
import { CoverImage } from "@/components/CoverImage";
import { Gallery } from "@/components/Gallery";
import { SectionHeader } from "@/components/ui";
import { VideoEmbed } from "@/components/VideoEmbed";
import { Credits } from "@/components/work/Credits";
import { t } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getProject, getProjects } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import type { Locale } from "@/lib/types";

export async function generateStaticParams() {
  const projects = await getProjects();
  // Cache Components needs at least one entry; the placeholder renders notFound().
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/[locale]/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = (await rootLocale()) as Locale;
  const data = await getProject(slug);
  if (!data) return {};
  const { project } = data;
  return pageMetadata({
    locale,
    path: `/work/${slug}`,
    title: t(project.title, locale),
    description: t(project.summary, locale),
    image: project.cover,
  });
}

export default function ProjectPage({ params }: PageProps<"/[locale]/work/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <ProjectContent params={params} />
    </Suspense>
  );
}

async function ProjectContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = (await rootLocale()) as Locale;
  const data = await getProject(slug);
  if (!data) notFound();

  const { project, next } = data;
  const dict = getDictionary(locale);
  const title = t(project.title, locale);
  const galleryLabels = dict.gallery;
  const meta = [
    project.client && { k: dict.project.client, v: project.client },
    { k: dict.project.year, v: String(project.year) },
    { k: dict.project.role, v: project.roles.map((r) => dict.work.roles[r]).join(", ") },
    { k: dict.project.category, v: dict.work.categories[project.category] },
    project.format && { k: dict.project.format, v: project.format },
  ].filter(Boolean) as { k: string; v: string }[];
  const vertical = project.video?.vertical ?? false;

  const metaList = (cols: string) => (
    <dl className={`grid gap-x-6 gap-y-6 self-start ${cols}`}>
      {meta.map(({ k, v }) => (
        <div key={k} className="border-t border-line pt-3">
          <dt className="label-mono text-mute">{k}</dt>
          <dd className="mt-1.5">{v}</dd>
        </div>
      ))}
    </dl>
  );
  const story = (
    <>
      <div className="space-y-6 text-lg leading-relaxed text-paper/90 md:text-xl">
        {project.description.map((p, i) => (
          <p key={i}>{t(p, locale)}</p>
        ))}
      </div>
      <Credits
        credits={project.credits}
        locale={locale}
        title={dict.project.credits}
        moreLabel={dict.project.moreCredits}
      />
    </>
  );

  return (
    <article>
      <header className="container-cine pt-28 md:pt-40">
        <Link
          href={`/${locale}/work`}
          className="inline-flex min-h-11 items-center gap-2 label-mono text-mute transition-colors hover:text-paper"
        >
          <ArrowLeft size={14} aria-hidden /> {dict.project.back}
        </Link>
        <p className="mt-10 label-mono text-gold">
          {dict.work.categories[project.category]} · {project.year}
        </p>
        <h1 className="focus-in mt-4 font-serif text-[clamp(3rem,10vw,9rem)] italic leading-[0.95] tracking-tight">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-mute md:text-xl">{t(project.summary, locale)}</p>
      </header>

      {vertical && project.video ? (
        // Vertical work (TikTok, Reels, Shorts): the 9:16 player sits beside the story
        // instead of floating in an empty widescreen band.
        <div className="container-cine grid gap-12 py-12 md:grid-cols-12 md:gap-8 md:py-16">
          <div className="md:col-span-5 lg:col-span-4">
            <div className="mx-auto max-w-[460px] md:sticky md:top-24">
              <VideoEmbed video={project.video} title={title} poster={project.cover} playLabel={dict.project.play} eager />
            </div>
          </div>
          <div className="md:col-span-7 md:col-start-6 lg:col-span-7 lg:col-start-6">
            {metaList("grid-cols-2")}
            <div className="mt-12">{story}</div>
          </div>
        </div>
      ) : (
        <>
          <div className="container-cine mt-12 md:mt-16">
            {project.video ? (
              <VideoEmbed video={project.video} title={title} poster={project.cover} playLabel={dict.project.play} eager />
            ) : (
              <div className="relative aspect-video overflow-hidden">
                <CoverImage
                  image={project.cover}
                  alt={project.cover.alt || title}
                  sizes="(min-width: 1536px) 1440px, 95vw"
                  ratio={16 / 9}
                  loading="eager"
                  fetchPriority="high"
                />
              </div>
            )}
          </div>

          <div className="container-cine grid gap-10 py-14 md:grid-cols-12 md:gap-8 md:py-28">
            <div className="md:col-span-4">{metaList("grid-cols-2 md:grid-cols-1")}</div>
            <div className="md:col-span-7 md:col-start-6">{story}</div>
          </div>
        </>
      )}

      {project.stills.length > 0 && (
        <section className="container-cine pb-14 md:pb-28">
          <SectionHeader index="01" label={dict.project.stills} />
          <div className="mt-8">
            {/* vertical work keeps each frame's own ratio instead of a 2.39:1 crop */}
            <Gallery images={project.stills} labels={galleryLabels} layout={vertical ? "masonry" : "frames"} />
          </div>
        </section>
      )}

      {project.bts.length > 0 && (
        <section className="container-cine pb-14 md:pb-28">
          <SectionHeader index="02" label={dict.project.bts} />
          <div className="mt-8">
            <Gallery images={project.bts} labels={galleryLabels} layout="masonry" />
          </div>
        </section>
      )}

      {next && next.slug !== project.slug && (
        <Link
          href={`/${locale}/work/${next.slug}`}
          prefetch
          data-cursor="view"
          className="group relative block overflow-hidden border-t border-line"
        >
          <CoverImage
            image={next.cover}
            alt=""
            sizes="100vw"
            // tall band on phones, letterbox-wide from tablet up
            ratio={3 / 4}
            art={[{ media: "(min-width: 768px)" }]}
            className="opacity-40 transition-[opacity,transform] duration-[1400ms] ease-(--ease-cine) group-hover:scale-[1.03] group-hover:opacity-60"
          />
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink via-ink/40 to-ink/60" />
          <div className="container-cine relative flex min-h-[38svh] flex-col justify-end py-12 md:min-h-[60svh] md:py-24">
            <p className="label-mono text-gold">{dict.project.next}</p>
            <p className="mt-4 flex flex-wrap items-end gap-x-6 font-serif text-[clamp(2.25rem,8vw,7rem)] italic leading-none">
              {t(next.title, locale)}
              <ArrowRight
                size={56}
                aria-hidden
                className="mb-2 transition-transform duration-500 ease-(--ease-cine) group-hover:translate-x-3"
              />
            </p>
          </div>
        </Link>
      )}
    </article>
  );
}
