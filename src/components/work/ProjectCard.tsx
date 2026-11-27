import Link from "next/link";
import { t } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale, Project } from "@/lib/types";
import { CoverImage, type ArtCrop } from "../CoverImage";
import { HoverVideo } from "./HoverVideo";

export type CardLabels = Pick<Dictionary["work"], "roles" | "categories">;

export function ProjectCard({
  project,
  locale,
  labels,
  aspect = "aspect-video",
  ratio = 16 / 9,
  art,
  sizes = "(min-width: 768px) 50vw, 100vw",
  priority = false,
  headingLevel: H = "h3",
}: {
  project: Project;
  locale: Locale;
  labels: CardLabels;
  /** Tailwind aspect classes for the frame… */
  aspect?: string;
  /** …and the same aspect as numbers, so the CDN crops to fit (see CoverImage). */
  ratio?: number;
  art?: ArtCrop[];
  sizes?: string;
  /** Above the fold: load the cover eagerly with high priority (it is the page's LCP). */
  priority?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  const roles = project.roles.map((r) => labels.roles[r]).join(" · ");

  return (
    // @container: the caption adapts to the card's own width (narrow TikTok cards stack it)
    <Link
      href={`/${locale}/work/${project.slug}`}
      prefetch
      data-cursor="view"
      className="group @container block outline-offset-8"
    >
      {/* matte: the frame opens like a letterbox as it scrolls into view */}
      <div className={`matte relative overflow-hidden bg-ink-2 ${aspect}`}>
        <CoverImage
          image={project.cover}
          alt={project.cover.alt || t(project.title, locale)}
          sizes={sizes}
          ratio={ratio}
          art={art}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className="transition-[transform,filter] duration-[1400ms] ease-(--ease-cine) group-hover:scale-[1.045] group-hover:brightness-110"
        />
        {project.previewVideo && <HoverVideo src={project.previewVideo} />}
        <div aria-hidden className="viewfinder absolute inset-3 opacity-0 transition-opacity duration-500 group-hover:opacity-100 md:inset-5" />
        {/* Always shown on touch screens (no hover there); revealed on hover with a mouse. */}
        <span
          aria-hidden
          className="absolute left-4 top-4 flex items-center gap-2 bg-ink/50 px-2 py-1 label-mono backdrop-blur-sm transition-opacity duration-500 can-hover:bg-transparent can-hover:opacity-0 can-hover:backdrop-blur-none can-hover:group-hover:opacity-100 md:left-8 md:top-8"
        >
          <span className="size-1.5 rounded-full bg-rec" />
          {labels.categories[project.category]}
          {project.video?.vertical && <span className="text-paper/60">· 9:16</span>}
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-2 @md:flex-row @md:items-start @md:justify-between @md:gap-6">
        <div className="min-w-0">
          <H className="font-serif text-xl italic leading-tight transition-colors duration-300 group-hover:text-gold @xs:text-2xl @2xl:text-3xl">
            {t(project.title, locale)}
          </H>
          <p className="mt-1.5 line-clamp-2 text-sm text-mute">
            {project.client && <span className="text-paper/80">{project.client} — </span>}
            {t(project.summary, locale)}
          </p>
        </div>
        <p className="label-mono text-mute @md:shrink-0 @md:pt-1.5 @md:text-right">
          <span className="@md:block">{project.year}</span>
          <span aria-hidden className="@md:hidden"> · </span>
          <span className="@md:block">{roles}</span>
        </p>
      </div>
    </Link>
  );
}
