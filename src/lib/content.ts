/**
 * Single entry point for all site content.
 * Reads from Sanity when SANITY_PROJECT_ID is set, otherwise from sample-data.ts.
 * Results are cached for an hour and refreshed instantly by /api/revalidate.
 */
import { cacheLife, cacheTag } from "next/cache";
import * as sample from "./sample-data";
import { creditRole } from "./credit-roles";
import * as sampleBlog from "./sample-blog";
import {
  AWARDS_QUERY,
  CLIENTS_QUERY,
  POST_CATEGORIES_QUERY,
  POSTS_QUERY,
  PRODUCTS_QUERY,
  PROJECTS_QUERY,
  SETTINGS_QUERY,
  sanity,
} from "./sanity";
import type { Award, Client, Credit, L10n, Post, PostCategory, Product, Project, Settings } from "./types";
import { parseVideo } from "./video";
import { parseYouTubeId } from "./youtube";

export const CONTENT_TAG = "content";

/** Shape returned by GROQ: the video is still the raw link typed in the CMS. */
type Raw<T> = Omit<T, "video"> & { video?: string | null; vertical?: boolean | null };

type RawCredit = { roleKey?: string | null; role?: Partial<L10n> | null; names?: string[] | null; name?: string | null };

const emptyText = { vi: "", en: "" };

/**
 * A credit row from the CMS: a role picked from the list (translated
 * automatically) or typed in by hand, and one or more names.
 */
function normalizeCredits(raw?: RawCredit[] | null): Credit[] {
  return (raw ?? [])
    .map((c) => {
      const preset = c.roleKey && c.roleKey !== "other" ? creditRole(c.roleKey) : undefined;
      const vi = preset?.vi ?? c.role?.vi ?? "";
      const role = preset ?? { vi, en: c.role?.en || vi };
      const names = (c.names?.length ? c.names : c.name ? [c.name] : []).map((n) => n.trim()).filter(Boolean);
      return { role, names };
    })
    .filter((c) => (c.role.vi || c.role.en) && c.names.length);
}

function normalizeSettings(raw: Partial<Settings> & { showreel?: string }): Settings {
  return {
    name: raw.name ?? "",
    roles: raw.roles ?? emptyText,
    tagline: raw.tagline ?? emptyText,
    intro: raw.intro ?? emptyText,
    bio: raw.bio ?? [],
    location: raw.location ?? emptyText,
    portrait: raw.portrait ?? sample.settings.portrait,
    heroImages: (raw.heroImages ?? []).filter(Boolean),
    heroVideoUrl: raw.heroVideoUrl ?? undefined,
    showreelYoutubeId: parseYouTubeId(raw.showreel),
    stats: raw.stats ?? [],
    email: raw.email ?? "",
    phone: raw.phone ?? "",
    zaloUrl: raw.zaloUrl ?? "",
    socials: raw.socials ?? {},
    siteUrl: raw.siteUrl || process.env.SITE_URL || "",
  };
}

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  if (!sanity) return { ...sample.settings, siteUrl: process.env.SITE_URL || sample.settings.siteUrl };
  const raw = await sanity.fetch<(Partial<Settings> & { showreel?: string }) | null>(SETTINGS_QUERY);
  return raw ? normalizeSettings(raw) : sample.settings;
}

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  if (!sanity) return sample.projects;
  const raw = await sanity.fetch<(Omit<Raw<Project>, "credits"> & { credits?: RawCredit[] | null })[]>(PROJECTS_QUERY);
  return raw
    .filter((p) => p.cover)
    .map(({ video, vertical, credits, ...p }) => ({
      ...p,
      video: parseVideo(video, Boolean(vertical)),
      client: p.client ?? undefined,
      roles: p.roles ?? [],
      summary: p.summary ?? emptyText,
      description: p.description ?? [],
      credits: normalizeCredits(credits),
      format: p.format ?? undefined,
      previewVideo: p.previewVideo ?? undefined,
    }));
}

export async function getProject(slug: string) {
  const projects = await getProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) return null;
  return {
    project: projects[index],
    next: projects[(index + 1) % projects.length],
  };
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  if (!sanity) return sample.products;
  const raw = await sanity.fetch<Raw<Product>[]>(PRODUCTS_QUERY);
  return raw
    .filter((p) => p.image)
    .map(({ video, vertical, ...p }) => ({
      ...p,
      video: parseVideo(video, Boolean(vertical)),
      tagline: p.tagline ?? emptyText,
      description: p.description ?? [],
      features: p.features ?? [],
      price: p.price ?? 0,
      compareAtPrice: p.compareAtPrice ?? undefined,
      badge: p.badge ?? undefined,
      zaloUrl: p.zaloUrl ?? undefined,
    }));
}

export async function getProduct(slug: string) {
  const products = await getProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getClients(): Promise<Client[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  if (!sanity) return sample.clients;
  const raw = await sanity.fetch<Client[]>(CLIENTS_QUERY);
  return raw.map((c) => ({ ...c, logo: c.logo?.url ? c.logo : undefined, logoStyle: c.logoStyle ?? "mono" }));
}

// ---------------------------------------------------------------- blog
export async function getPostCategories(): Promise<PostCategory[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  if (!sanity) return sampleBlog.postCategories;
  const raw = await sanity.fetch<PostCategory[]>(POST_CATEGORIES_QUERY);
  return raw.map((c) => ({ ...c, description: c.description ?? undefined }));
}

/** All published posts, newest first, in both languages. */
export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  if (!sanity) return [...sampleBlog.posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const raw = await sanity.fetch<Post[]>(POSTS_QUERY);
  return raw
    .filter((p) => p.cover?.url && p.title)
    .map((p) => ({
      ...p,
      excerpt: p.excerpt ?? "",
      category: p.category ?? undefined,
      translation: p.translation?.slug ? p.translation : undefined,
      seoTitle: p.seoTitle ?? undefined,
      seoDescription: p.seoDescription ?? undefined,
      body: p.body ?? [],
    }));
}

export async function getPost(slug: string) {
  const posts = await getPosts();
  return posts.find((p) => p.slug === slug) ?? null;
}

export async function getAwards(): Promise<Award[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  if (!sanity) return sample.awards;
  return sanity.fetch<Award[]>(AWARDS_QUERY);
}
