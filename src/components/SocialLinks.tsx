import { FacebookLogo, Globe, InstagramLogo, TiktokLogo, YoutubeLogo } from "@phosphor-icons/react/ssr";
import type { Socials } from "@/lib/types";

const ICONS = {
  instagram: { Icon: InstagramLogo, label: "Instagram" },
  youtube: { Icon: YoutubeLogo, label: "YouTube" },
  facebook: { Icon: FacebookLogo, label: "Facebook" },
  tiktok: { Icon: TiktokLogo, label: "TikTok" },
  vimeo: { Icon: Globe, label: "Vimeo" },
  imdb: { Icon: Globe, label: "IMDb" },
} as const;

export function SocialLinks({ socials, className = "" }: { socials: Socials; className?: string }) {
  const entries = (Object.keys(ICONS) as (keyof Socials)[]).filter((key) => socials[key]);
  if (!entries.length) return null;
  return (
    <ul className={`flex flex-wrap items-center gap-1 ${className}`}>
      {entries.map((key) => {
        const { Icon, label } = ICONS[key];
        return (
          <li key={key}>
            <a
              href={socials[key]}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="grid size-11 place-items-center rounded-full text-mute transition-colors duration-200 hover:bg-paper/10 hover:text-paper"
            >
              <Icon size={20} aria-hidden />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
