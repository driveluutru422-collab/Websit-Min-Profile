import { createClient, type SanityClient } from "@sanity/client";

const projectId = process.env.SANITY_PROJECT_ID;
const dataset = process.env.SANITY_DATASET || "production";

/** True once SANITY_PROJECT_ID is set; until then the site uses sample-data.ts. */
export const sanityEnabled = Boolean(projectId);

/**
 * Search engines may index the site only once it shows real content (Sanity
 * connected). The sample content — invented name, clients and awards — must
 * never end up in Google. ALLOW_INDEXING=true overrides this.
 */
export const indexingAllowed = sanityEnabled || process.env.ALLOW_INDEXING === "true";

export const sanity: SanityClient | null = projectId
  ? createClient({
      projectId,
      dataset,
      apiVersion: "2025-01-01",
      // Results are cached by Next.js and refetched only after a publish
      // (webhook) or once an hour, so read straight from the API: the API CDN
      // can still hold the old version for a moment right after a publish.
      useCdn: false,
      perspective: "published",
    })
  : null;

// ---------------------------------------------------------------- GROQ
const IMAGE = `{
  "url": asset->url,
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height,
  "lqip": asset->metadata.lqip,
  "alt": coalesce(alt, ""),
  "hotspot": hotspot{ x, y }
}`;

export const SETTINGS_QUERY = `*[_type == "settings"][0]{
  name, roles, tagline, intro, bio, location,
  "portrait": portrait${IMAGE},
  "heroImages": heroImages[]${IMAGE},
  "heroVideoUrl": heroVideo.asset->url,
  "showreel": showreel,
  stats[]{ value, label },
  email, phone, zaloUrl, socials, siteUrl
}`;

const PROJECT_FIELDS = `
  "slug": slug.current,
  title, client, year, roles, category,
  video, vertical,
  "previewVideo": previewVideo.asset->url,
  "cover": cover${IMAGE},
  summary, description, format,
  credits[]{ roleKey, role, names, name },
  "stills": coalesce(stills[]${IMAGE}, []),
  "bts": coalesce(bts[]${IMAGE}, []),
  "featured": coalesce(featured, false)
`;

export const PROJECTS_QUERY = `*[_type == "project" && defined(slug.current)]
  | order(coalesce(order, 999) asc, year desc){ ${PROJECT_FIELDS} }`;

export const PRODUCTS_QUERY = `*[_type == "product" && defined(slug.current)]
  | order(coalesce(order, 999) asc){
    "slug": slug.current, kind, title, tagline, description, features,
    price, compareAtPrice, badge,
    "image": image${IMAGE},
    "gallery": coalesce(gallery[]${IMAGE}, []),
    video, vertical,
    "curriculum": coalesce(curriculum[]{ title }, []),
    zaloUrl
  }`;

export const CLIENTS_QUERY = `*[_type == "client"] | order(coalesce(order, 999) asc){
  name, "logo": logo${IMAGE}, logoStyle
}`;

// ---------------------------------------------------------------- blog
export const POST_CATEGORIES_QUERY = `*[_type == "postCategory" && defined(slug.current)]
  | order(coalesce(order, 999) asc, title.vi asc){ "slug": slug.current, title, description }`;

export const POSTS_QUERY = `*[_type == "post" && defined(slug.current)] | order(publishedAt desc){
  "slug": slug.current,
  "language": coalesce(language, "vi"),
  title, excerpt,
  "cover": cover${IMAGE},
  "category": category->{ "slug": slug.current, title, description },
  "tags": coalesce(tags, []),
  "publishedAt": coalesce(publishedAt, _createdAt),
  "updatedAt": _updatedAt,
  seoTitle, seoDescription,
  "noindex": coalesce(noindex, false),
  "relatedProjects": coalesce(relatedProjects[]->slug.current, []),
  "translation": translation->{ language, "slug": slug.current },
  "body": coalesce(body[]{
    ...,
    _type == "image" => {
      _type, _key, caption, layout,
      "url": asset->url,
      "width": asset->metadata.dimensions.width,
      "height": asset->metadata.dimensions.height,
      "lqip": asset->metadata.lqip,
      "alt": coalesce(alt, ""),
      "hotspot": hotspot{ x, y }
    },
    _type == "gallery" => { _type, _key, caption, "images": images[]${IMAGE} },
    _type == "videoEmbed" => { _type, _key, url, caption, "poster": poster${IMAGE} },
    _type == "linkCard" => { _type, _key, url, title, description, "image": image${IMAGE} },
    markDefs[]{
      ...,
      _type == "internalLink" => {
        _type, _key,
        "refType": reference->_type,
        "slug": reference->slug.current,
        "language": reference->language
      }
    }
  }, [])
}`;

export const AWARDS_QUERY =`*[_type == "award"] | order(year desc){
  kind, title, event, year, project, url
}`;
