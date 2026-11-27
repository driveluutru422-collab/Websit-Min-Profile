import Image from "next/image";
import Link from "next/link";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { getHeadings } from "@/lib/portable-text";
import type {
  Locale,
  PostBodyItem,
  PostGalleryBlock,
  PostImageBlock,
  PostLinkCardBlock,
  PostVideoBlock,
} from "@/lib/types";
import { parseVideo } from "@/lib/video";
import { Gallery, type GalleryLabels } from "../Gallery";
import { VideoEmbed } from "../VideoEmbed";
import { LinkCard } from "./LinkCard";

type LinkMark = { _type: "link"; href?: string; nofollow?: boolean };
type InternalLinkMark = { _type: "internalLink"; refType?: "project" | "product" | "post"; slug?: string; language?: Locale };

/** URL of a page linked from inside a post (project, product or another post). */
function internalHref(mark: InternalLinkMark, locale: Locale) {
  if (!mark.slug) return null;
  if (mark.refType === "project") return `/${locale}/work/${mark.slug}`;
  if (mark.refType === "product") return `/${locale}/shop/${mark.slug}`;
  if (mark.refType === "post") return `/${mark.language ?? locale}/blog/${mark.slug}`;
  return null;
}

/**
 * Renders a post body (Sanity Portable Text) as semantic HTML: real h2/h3 with
 * anchor ids for the table of contents, <figure>/<figcaption> for media,
 * proper rel attributes on outbound links and inline, lightweight video players.
 */
export function PostBody({
  body,
  locale,
  title,
  playLabel,
  galleryLabels,
}: {
  body: PostBodyItem[];
  /** The post's language: internal links point to pages in that language. */
  locale: Locale;
  title: string;
  playLabel: string;
  galleryLabels: GalleryLabels;
}) {
  const ids = new Map(getHeadings(body).map((h) => [h.key, h.id]));

  const components: PortableTextComponents = {
    block: {
      normal: ({ children }) => <p>{children}</p>,
      h2: ({ value, children }) => <h2 id={ids.get(value._key ?? "")}>{children}</h2>,
      h3: ({ value, children }) => <h3 id={ids.get(value._key ?? "")}>{children}</h3>,
      h4: ({ children }) => <h4>{children}</h4>,
      blockquote: ({ children }) => (
        <blockquote>
          <p>{children}</p>
        </blockquote>
      ),
    },
    list: {
      bullet: ({ children }) => <ul>{children}</ul>,
      number: ({ children }) => <ol>{children}</ol>,
    },
    marks: {
      link: ({ value, children }) => {
        const mark = value as LinkMark | undefined;
        const href = mark?.href ?? "#";
        const external = /^https?:\/\//.test(href);
        return (
          <a
            href={href}
            {...(external
              ? { target: "_blank", rel: mark?.nofollow ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer" }
              : {})}
          >
            {children}
          </a>
        );
      },
      internalLink: ({ value, children }) => {
        const href = value ? internalHref(value as InternalLinkMark, locale) : null;
        return href ? <Link href={href}>{children}</Link> : <>{children}</>;
      },
      code: ({ children }) => <code>{children}</code>,
    },
    types: {
      image: ({ value }: { value: PostImageBlock }) => {
        if (!value.url) return null;
        const wide = value.layout === "wide";
        return (
          <figure data-layout={wide ? "wide" : "normal"}>
            <Image
              src={value.url}
              width={value.width}
              height={value.height}
              alt={value.alt ?? ""}
              sizes={wide ? "(min-width: 1024px) 940px, 100vw" : "(min-width: 1024px) 700px, 100vw"}
              placeholder={value.lqip ? "blur" : "empty"}
              blurDataURL={value.lqip}
              className="h-auto w-full"
            />
            {value.caption && <figcaption>{value.caption}</figcaption>}
          </figure>
        );
      },
      gallery: ({ value }: { value: PostGalleryBlock }) =>
        value.images?.length ? (
          <figure data-layout="wide">
            <Gallery images={value.images} labels={galleryLabels} layout="masonry" />
            {value.caption && <figcaption>{value.caption}</figcaption>}
          </figure>
        ) : null,
      videoEmbed: ({ value }: { value: PostVideoBlock }) => {
        const video = parseVideo(value.url);
        // Not YouTube / TikTok / Vimeo: still useful as a link card.
        if (!video) return <LinkCard url={value.url} title={value.caption} />;
        return (
          <figure data-layout={video.vertical ? "normal" : "wide"}>
            <div className={video.vertical ? "mx-auto max-w-[360px]" : undefined}>
              <VideoEmbed
                video={video}
                title={value.caption || title}
                poster={value.poster ?? undefined}
                playLabel={playLabel}
                sizes={video.vertical ? "360px" : "(min-width: 1024px) 940px, 100vw"}
              />
            </div>
            {value.caption && <figcaption>{value.caption}</figcaption>}
          </figure>
        );
      },
      linkCard: ({ value }: { value: PostLinkCardBlock }) => (
        <LinkCard url={value.url} title={value.title} description={value.description} image={value.image ?? undefined} />
      ),
    },
  };

  return (
    <div className="prose-cine">
      <PortableText value={body} components={components} />
    </div>
  );
}
