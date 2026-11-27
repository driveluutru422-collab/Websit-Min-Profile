import { toPlainText, type PortableTextBlock } from "@portabletext/react";
import type { PostBodyItem } from "./types";

export const isTextBlock = (item: PostBodyItem): item is PortableTextBlock => item._type === "block";

/** URL-safe id from Vietnamese text: "Ánh sáng tự nhiên" → "anh-sang-tu-nhien". */
export const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 64);

export type Heading = { key: string; id: string; text: string; level: 2 | 3 };

/** H2/H3 headings with stable, unique anchor ids — used for both the table of contents and the rendered headings. */
export function getHeadings(body: PostBodyItem[]): Heading[] {
  const seen = new Map<string, number>();
  return body
    .filter(isTextBlock)
    .filter((b) => b.style === "h2" || b.style === "h3")
    .map((b) => {
      const text = toPlainText(b).trim();
      const base = slugify(text) || "muc";
      const n = (seen.get(base) ?? 0) + 1;
      seen.set(base, n);
      return { key: b._key ?? base, id: n > 1 ? `${base}-${n}` : base, text, level: b.style === "h2" ? 2 : 3 };
    });
}

export const plainText = (body: PostBodyItem[]) => toPlainText(body.filter(isTextBlock));

/** Minutes to read at ~220 words a minute (Vietnamese counts syllables as words). */
export function readingMinutes(body: PostBodyItem[]): number {
  const words = plainText(body).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
