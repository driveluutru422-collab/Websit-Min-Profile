import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import { getLinkPreview } from "@/lib/link-preview";
import type { ImageAsset } from "@/lib/types";
import { CoverImage } from "../CoverImage";

/**
 * A link to any page as a preview card. Fields typed in the CMS win; anything
 * left empty is read from the page's own Open Graph tags (cached), and with
 * nothing at all the card still shows the site's address.
 */
export async function LinkCard({
  url,
  title,
  description,
  image,
}: {
  url: string;
  title?: string;
  description?: string;
  image?: ImageAsset;
}) {
  const preview = title && description && image ? {} : await getLinkPreview(url);
  let host = url;
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {}
  const heading = title || preview.title || host;
  const text = description || preview.description;
  const remoteImage = image ? undefined : preview.image;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="link-card group flex overflow-hidden border border-line bg-ink-2 transition-colors duration-300 hover:border-line-strong"
    >
      {(image || remoteImage) && (
        <span className="relative hidden w-44 shrink-0 overflow-hidden bg-ink-3 sm:block">
          {image ? (
            <CoverImage image={image} alt="" sizes="176px" ratio={1} />
          ) : (
            // A third-party preview image of unknown size and host: a plain lazy <img>.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={remoteImage}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute inset-0 size-full object-cover"
            />
          )}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-5">
        <span className="label-mono text-mute">{preview.siteName || host}</span>
        <span className="font-serif text-xl italic leading-snug text-paper transition-colors group-hover:text-gold">
          {heading}
        </span>
        {text && <span className="line-clamp-2 text-sm leading-relaxed text-mute">{text}</span>}
      </span>
      <ArrowUpRight
        size={18}
        aria-hidden
        className="m-5 shrink-0 self-start text-mute transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold"
      />
    </a>
  );
}
