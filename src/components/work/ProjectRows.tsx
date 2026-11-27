import type { CSSProperties } from "react";
import type { Locale, Project } from "@/lib/types";
import { isVerticalProject } from "@/lib/video";
import { ProjectCard, type CardLabels } from "./ProjectCard";

const WIDE = 2.39;
const LANDSCAPE = 16 / 9;
const VERTICAL = 9 / 16;
/** Sum of frame ratios a row may hold: two films, a film + up to three TikToks, or six TikToks. */
const ROW_CAPACITY = 3.6;
/** Rows below this would blow up when stretched to full width; they keep normal height instead. */
const MIN_STRETCH = 2.3;
/** A row this short (e.g. one film + one TikTok) tries to pull in a nearby TikTok. */
const SHORT_ROW = 2.9;
/** How far ahead (in projects) a TikTok may be pulled forward to fill a short row. */
const LOOKAHEAD = 3;
/** The "two films side by side" row, used to size short rows. */
const NORMAL_ROW = 2 * LANDSCAPE;

type Item = { project: Project; vertical: boolean; ratio: number };
type Row = { items: Item[]; feature: boolean; spacer: number };

/**
 * Lays projects out in justified rows. Every project keeps the shape of the
 * work itself — 16:9 for films, commercials, MVs, documentaries and corporate
 * films, 9:16 for TikTok — and every frame in a row has the same height
 * (each card's width is proportional to its ratio; see `.project-row`).
 * A lone film at the start or end becomes a full-width 2.39:1 feature.
 */
function toRows(projects: Project[], feature: boolean): Row[] {
  const items = projects.map((project) => {
    const vertical = isVerticalProject(project);
    return { project, vertical, ratio: vertical ? VERTICAL : LANDSCAPE };
  });
  const rows: Row[] = [];
  const sum = (list: Item[]) => list.reduce((s, i) => s + i.ratio, 0);
  const queue = [...items];

  if (feature && queue[0] && !queue[0].vertical) {
    rows.push({ items: [queue.shift()!], feature: true, spacer: 0 });
  }
  while (queue.length) {
    const row = [queue.shift()!];
    for (;;) {
      const next = queue[0];
      if (next && sum(row) + next.ratio <= ROW_CAPACITY) {
        row.push(queue.shift()!);
        continue;
      }
      // A film + one TikTok would make a tall, half-empty-looking row: pull the
      // nearest TikTok forward (never more than LOOKAHEAD places) to fill it.
      if (sum(row) < SHORT_ROW) {
        const pull = queue
          .slice(0, LOOKAHEAD)
          .findIndex((c) => c.vertical && sum(row) + c.ratio <= ROW_CAPACITY);
        if (pull >= 0) {
          row.push(queue.splice(pull, 1)[0]);
          continue;
        }
      }
      break;
    }
    rows.push({ items: row, feature: false, spacer: 0 });
  }

  const last = rows.at(-1);
  if (last && !last.feature) {
    const total = sum(last.items);
    if (last.items.length === 1 && !last.items[0].vertical) last.feature = true;
    else if (total < MIN_STRETCH) last.spacer = NORMAL_ROW - total;
  }
  return rows;
}

export function ProjectRows({
  projects,
  locale,
  labels,
  feature = true,
  priority = false,
  mobileLimit,
  headingLevel = "h3",
}: {
  projects: Project[];
  locale: Locale;
  labels: CardLabels;
  /** Open with the first film as a full-width feature. */
  feature?: boolean;
  /** The first card is at the top of the page (its image is the LCP): load it eagerly. */
  priority?: boolean;
  /** On phones show only the first N projects (the rest stay on tablet and desktop). */
  mobileLimit?: number;
  /** h2 when the list sits directly under the page's h1 (keeps the heading outline sequential). */
  headingLevel?: "h2" | "h3";
}) {
  const rows = toRows(projects, feature);
  // index of each row's first project in the overall list
  const starts = rows.map((_, r) => rows.slice(0, r).reduce((n, row) => n + row.items.length, 0));
  return (
    <div className="flex flex-col gap-12 md:gap-20">
      {rows.map((row, r) => {
        const rowStart = starts[r];
        const hiddenOnPhone = mobileLimit !== undefined && rowStart >= mobileLimit;
        return (
          <ul key={r} className={`project-row ${hiddenOnPhone ? "max-md:hidden" : ""}`}>
            {row.items.map(({ project, vertical, ratio }, i) => (
              <li
                key={project.slug}
                data-shape={row.feature ? "feature" : vertical ? "vertical" : "landscape"}
                className={mobileLimit !== undefined && rowStart + i >= mobileLimit ? "max-md:hidden" : undefined}
                style={{ "--r": ratio } as CSSProperties}
              >
                <ProjectCard
                  project={project}
                  locale={locale}
                  labels={labels}
                  aspect={vertical ? "aspect-[9/16]" : row.feature ? "aspect-video md:aspect-[2.39/1]" : "aspect-video"}
                  ratio={ratio}
                  art={row.feature ? [{ media: "(min-width: 768px)", ratio: WIDE }] : undefined}
                  priority={priority && rowStart + i === 0}
                  headingLevel={headingLevel}
                  sizes={
                    row.feature
                      ? "100vw"
                      : vertical
                        ? "(min-width: 768px) 24vw, 50vw"
                        : "(min-width: 768px) 60vw, 100vw"
                  }
                />
              </li>
            ))}
            {row.spacer > 0 && <li aria-hidden className="project-row-spacer" style={{ "--r": row.spacer } as CSSProperties} />}
          </ul>
        );
      })}
    </div>
  );
}
