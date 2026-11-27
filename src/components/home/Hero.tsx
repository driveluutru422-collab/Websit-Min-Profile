import { ArrowDown } from "@phosphor-icons/react/ssr";
import { t } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getProjects, getSettings } from "@/lib/content";
import type { Locale } from "@/lib/types";
import { VideoDialog } from "../VideoDialog";
import { HeroMedia } from "./HeroMedia";
import { Timecode } from "./Timecode";

export async function Hero({ locale }: { locale: Locale }) {
  const [settings, projects] = await Promise.all([getSettings(), getProjects()]);
  const dict = getDictionary(locale);
  const images = settings.heroImages.length
    ? settings.heroImages
    : projects.slice(0, 4).map((p) => p.cover);

  return (
    <section className="relative isolate flex h-svh min-h-[600px] flex-col justify-end overflow-hidden">
      <HeroMedia
        images={images}
        videoUrl={settings.heroVideoUrl}
        pauseLabel={dict.hero.pause}
        playLabel={dict.hero.play}
      />

      {/* legibility: dark at the bottom where the title sits, light vignette elsewhere */}
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink via-ink/30 to-ink/50" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgb(10_10_10/0.55)_100%)]" />

      {/* viewfinder overlay */}
      <div aria-hidden className="viewfinder pointer-events-none absolute inset-x-4 bottom-4 top-20 opacity-50 md:inset-x-8 md:bottom-8 md:top-28" />
      <div
        aria-hidden
        className="absolute left-7 top-24 z-10 flex items-center gap-3 label-mono text-paper/80 md:left-12 md:top-32"
      >
        <span className="size-2 rounded-full bg-rec animate-blink" />
        <span>REC</span>
        <Timecode />
      </div>
      <p aria-hidden className="absolute right-20 top-24 z-10 hidden label-mono text-paper/60 sm:block md:right-24 md:top-32">
        4K · 24 FPS · 2.39:1
      </p>

      <div className="container-cine relative z-10 pb-12 md:pb-20">
        <p className="fade-in label-mono text-gold">{t(settings.roles, locale)}</p>
        <h1
          className="focus-in mt-4 font-display text-[clamp(3.75rem,16vw,15rem)] leading-[0.9]"
          style={{ animationDelay: "150ms" }}
        >
          {settings.name}
        </h1>
        <div
          className="fade-in mt-8 flex flex-wrap items-end justify-between gap-8"
          style={{ animationDelay: "450ms" }}
        >
          <p className="max-w-md font-serif text-xl italic text-paper/90 md:text-2xl">
            {t(settings.tagline, locale)}
          </p>
          <div className="flex items-center gap-8">
            <VideoDialog
              youtubeId={settings.showreelYoutubeId}
              label={dict.hero.showreel}
              closeLabel={dict.hero.closeVideo}
              title={`${settings.name} — Showreel`}
            />
            <a
              href="#work"
              className="hidden min-h-11 items-center gap-2 label-mono text-mute transition-colors hover:text-paper md:inline-flex"
            >
              {dict.hero.scroll}
              <ArrowDown size={14} aria-hidden className="motion-safe:animate-bounce" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
