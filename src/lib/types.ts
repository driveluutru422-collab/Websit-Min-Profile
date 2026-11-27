import type { PortableTextBlock } from "@portabletext/react";

export type Locale = "vi" | "en";

/** A piece of text in both languages. */
export type L10n = { vi: string; en: string };

export type Role = "director" | "dop";
export type Category = "film" | "commercial" | "music-video" | "documentary" | "corporate" | "tiktok";

export interface ImageAsset {
  url: string;
  width: number;
  height: number;
  alt?: string;
  /** Tiny base64 blur placeholder (Sanity provides this). */
  lqip?: string;
  /** Focal point chosen in the CMS (0–1); keeps the subject in frame when the image is cropped. */
  hotspot?: { x: number; y: number };
}

/** A hosted video: YouTube (incl. Shorts), TikTok or Vimeo. */
export interface Video {
  provider: "youtube" | "tiktok" | "vimeo";
  id: string;
  /** 9:16 — TikTok, Reels, Shorts. */
  vertical: boolean;
}

/** One crew position and everyone who held it (e.g. Cast: three names). */
export interface Credit {
  role: L10n;
  names: string[];
}

export interface Project {
  slug: string;
  title: L10n;
  client?: string;
  year: number;
  roles: Role[];
  category: Category;
  video?: Video;
  /** Short silent MP4 loop played on hover (optional). */
  previewVideo?: string;
  cover: ImageAsset;
  summary: L10n;
  description: L10n[];
  /** e.g. "ARRI Alexa Mini LF · Cooke S4 · 2.39:1" */
  format?: string;
  credits: Credit[];
  stills: ImageAsset[];
  bts: ImageAsset[];
  featured: boolean;
}

export interface CurriculumItem {
  title: L10n;
}

export interface Product {
  slug: string;
  kind: "lut" | "course";
  title: L10n;
  tagline: L10n;
  description: L10n[];
  features: L10n[];
  /** Price in VND. */
  price: number;
  compareAtPrice?: number;
  badge?: L10n;
  image: ImageAsset;
  gallery: ImageAsset[];
  video?: Video;
  curriculum: CurriculumItem[];
  /** Overrides the default Zalo link from settings. */
  zaloUrl?: string;
}

export interface Client {
  name: string;
  logo?: ImageAsset;
  /** "mono" turns the logo into a white silhouette so every logo matches; "original" keeps its colours. */
  logoStyle?: "mono" | "original";
}

// ---------------------------------------------------------------- blog
export interface PostCategory {
  slug: string;
  title: L10n;
  description?: L10n;
}

/** Custom blocks a post body can contain besides text (see components/blog/PostBody). */
export type PostImageBlock = ImageAsset & { _type: "image"; _key: string; caption?: string; layout?: "normal" | "wide" };
export type PostGalleryBlock = { _type: "gallery"; _key: string; images: ImageAsset[]; caption?: string };
/** Any video link: YouTube, TikTok and Vimeo play inline; anything else becomes a link card. */
export type PostVideoBlock = { _type: "videoEmbed"; _key: string; url: string; caption?: string; poster?: ImageAsset };
/** A link to any page, shown as a preview card (fields left empty are read from the page itself). */
export type PostLinkCardBlock = { _type: "linkCard"; _key: string; url: string; title?: string; description?: string; image?: ImageAsset };

export type PostBodyItem = PortableTextBlock | PostImageBlock | PostGalleryBlock | PostVideoBlock | PostLinkCardBlock;

export interface Post {
  slug: string;
  /** A post is written in one language and lives only under that locale's URL. */
  language: Locale;
  title: string;
  /** One or two sentences; also the meta description unless seoDescription is set. */
  excerpt: string;
  cover: ImageAsset;
  category?: PostCategory;
  tags: string[];
  /** ISO dates */
  publishedAt: string;
  updatedAt: string;
  body: PostBodyItem[];
  /** Slugs of portfolio projects to link at the end of the post. */
  relatedProjects: string[];
  /** The same post in the other language, if it exists (drives hreflang). */
  translation?: { language: Locale; slug: string };
  seoTitle?: string;
  seoDescription?: string;
  noindex?: boolean;
}

export interface Award {
  kind: "award" | "selection" | "press";
  title: L10n;
  event: string;
  year: number;
  project?: string;
  url?: string;
}

export interface Stat {
  value: string;
  label: L10n;
}

export interface Socials {
  instagram?: string;
  youtube?: string;
  facebook?: string;
  tiktok?: string;
  vimeo?: string;
  imdb?: string;
}

export interface Settings {
  name: string;
  roles: L10n;
  tagline: L10n;
  intro: L10n;
  bio: L10n[];
  location: L10n;
  portrait: ImageAsset;
  heroImages: ImageAsset[];
  heroVideoUrl?: string;
  showreelYoutubeId: string;
  stats: Stat[];
  email: string;
  phone: string;
  zaloUrl: string;
  socials: Socials;
  siteUrl: string;
}
