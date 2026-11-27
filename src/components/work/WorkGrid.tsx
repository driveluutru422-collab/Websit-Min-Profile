"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Category, Locale, Project, Role } from "@/lib/types";
import { ProjectRows } from "./ProjectRows";

type Labels = Dictionary["work"];
type RoleFilter = Role | "all";
type CategoryFilter = Category | "all";

const ROLES: Role[] = ["director", "dop"];
const CATEGORIES: Category[] = ["film", "commercial", "music-video", "documentary", "corporate", "tiktok"];

function Chip({ active, onClick, children }: { active: boolean; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="min-h-11 shrink-0 snap-start whitespace-nowrap rounded-full border border-line-strong px-4 text-sm text-mute transition-colors duration-200 hover:border-paper hover:text-paper aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:text-ink"
    >
      {children}
    </button>
  );
}

/**
 * On phones each filter group is one swipeable row that bleeds to the screen
 * edge (the cut-off chip shows there is more); from tablet up the chips wrap.
 */
function ChipGroup({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{legend}</legend>
      <div className="-mx-4 flex snap-x items-center gap-2 overflow-x-auto scroll-px-4 px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
        {/* snap-start: the row's resting position is its very start, label included */}
        <span aria-hidden className="mr-2 min-w-[4.75rem] shrink-0 snap-start label-mono text-mute md:min-w-0">
          {legend}
        </span>
        {children}
      </div>
    </fieldset>
  );
}

/** Filterable project grid. The view is pure so it can also be the prerender fallback. */
export function WorkGridView({
  projects,
  locale,
  labels,
  role,
  category,
  onChange,
}: {
  projects: Project[];
  locale: Locale;
  labels: Labels;
  role: RoleFilter;
  category: CategoryFilter;
  onChange?: (next: { role: RoleFilter; category: CategoryFilter }) => void;
}) {
  // Only offer types that have at least one project, in a fixed order.
  const categories = useMemo(() => CATEGORIES.filter((c) => projects.some((p) => p.category === c)), [projects]);
  const visible = projects.filter(
    (p) => (role === "all" || p.roles.includes(role)) && (category === "all" || p.category === category),
  );
  const countLabel = (visible.length === 1 ? labels.countOne : labels.count).replace("{n}", String(visible.length));

  return (
    <>
      <div className="flex flex-col gap-5 border-b border-line pb-8 xl:flex-row xl:items-end xl:justify-between">
        <div className="flex flex-col gap-3 md:gap-4">
          <ChipGroup legend={labels.role}>
            <Chip active={role === "all"} onClick={() => onChange?.({ role: "all", category })}>
              {labels.all}
            </Chip>
            {ROLES.map((r) => (
              <Chip key={r} active={role === r} onClick={() => onChange?.({ role: r, category })}>
                {labels.roles[r]}
              </Chip>
            ))}
          </ChipGroup>
          <ChipGroup legend={labels.category}>
            <Chip active={category === "all"} onClick={() => onChange?.({ role, category: "all" })}>
              {labels.all}
            </Chip>
            {categories.map((c) => (
              <Chip key={c} active={category === c} onClick={() => onChange?.({ role, category: c })}>
                {labels.categories[c]}
              </Chip>
            ))}
          </ChipGroup>
        </div>
        <p role="status" aria-live="polite" className="label-mono text-mute">
          {countLabel}
        </p>
      </div>

      {visible.length ? (
        <div className="pt-12">
          <ProjectRows projects={visible} locale={locale} labels={labels} priority headingLevel="h2" />
        </div>
      ) : (
        <div className="py-24 text-center">
          <p className="text-mute">{labels.empty}</p>
          <button
            type="button"
            onClick={() => onChange?.({ role: "all", category: "all" })}
            className="mt-4 min-h-11 label-mono text-gold underline-offset-8 hover:underline"
          >
            {labels.reset}
          </button>
        </div>
      )}
    </>
  );
}

/** Reads/writes ?role=&type= so filtered views can be shared as links. */
export function WorkGrid(props: { projects: Project[]; locale: Locale; labels: Labels }) {
  const params = useSearchParams();
  const roleParam = params.get("role");
  const typeParam = params.get("type");
  const role: RoleFilter = roleParam === "director" || roleParam === "dop" ? roleParam : "all";
  const category: CategoryFilter = props.projects.some((p) => p.category === typeParam) ? (typeParam as Category) : "all";

  const onChange = (next: { role: RoleFilter; category: CategoryFilter }) => {
    const search = new URLSearchParams();
    if (next.role !== "all") search.set("role", next.role);
    if (next.category !== "all") search.set("type", next.category);
    const qs = search.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  };

  return <WorkGridView {...props} role={role} category={category} onChange={onChange} />;
}
