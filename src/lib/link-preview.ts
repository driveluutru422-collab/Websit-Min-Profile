import { cacheLife } from "next/cache";

export type LinkPreview = { title?: string; description?: string; image?: string; siteName?: string };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .trim();

/** Reads at most `limit` bytes — the <head> is all we need. */
async function readHead(res: Response, limit = 400_000) {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let html = "";
  while (html.length < limit) {
    const { done, value } = await reader.read();
    if (done) break;
    html += decoder.decode(value, { stream: true });
    if (html.includes("</head>")) break;
  }
  void reader.cancel().catch(() => {});
  return html;
}

function meta(html: string, ...names: string[]) {
  for (const name of names) {
    const n = name.replace(/[:.]/g, "\\$&");
    const a = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${n}["'][^>]*content=["']([^"']*)["']`, "i"));
    const b = html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${n}["']`, "i"));
    const value = a?.[1] ?? b?.[1];
    if (value) return decode(value);
  }
  return undefined;
}

/**
 * Title, description and image of any web page (Open Graph / Twitter tags), so
 * a pasted link in a blog post shows as a rich card without typing anything.
 * Cached for days; on any failure the card simply falls back to the address.
 */
export async function getLinkPreview(url: string): Promise<LinkPreview> {
  "use cache";
  cacheLife("days");
  try {
    const target = new URL(url);
    if (target.protocol !== "https:" && target.protocol !== "http:") return {};
    const res = await fetch(target, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; LinkPreview/1.0)", accept: "text/html" },
      redirect: "follow",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok || !res.headers.get("content-type")?.includes("text/html")) return {};
    const html = await readHead(res);
    const title = meta(html, "og:title", "twitter:title") ?? decode(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "");
    const image = meta(html, "og:image", "og:image:url", "twitter:image");
    return {
      title: title || undefined,
      description: meta(html, "og:description", "twitter:description", "description"),
      image: image ? new URL(image, res.url).toString() : undefined,
      siteName: meta(html, "og:site_name"),
    };
  } catch {
    return {};
  }
}
