/**
 * Finds bilingual fields ({ vi, en } objects — localeString / localeText in the
 * CMS) that have Vietnamese text but no English yet, anywhere in a document,
 * and returns Sanity patch paths for their `en` value.
 * Pure function: no network, easy to test.
 */
export type MissingEnglish = { path: string; vi: string };

const L10N_KEYS = new Set(["vi", "en", "_type", "_key"]);

const isL10n = (value: unknown): value is { vi: string; en?: string } =>
  !!value &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  typeof (value as { vi?: unknown }).vi === "string" &&
  Object.keys(value).every((k) => L10N_KEYS.has(k));

export function findMissingEnglish(node: unknown, path = "", out: MissingEnglish[] = []): MissingEnglish[] {
  if (Array.isArray(node)) {
    node.forEach((item, i) => {
      const key = item && typeof item === "object" && "_key" in item ? `_key=="${(item as { _key: string })._key}"` : String(i);
      findMissingEnglish(item, `${path}[${key}]`, out);
    });
  } else if (isL10n(node)) {
    // Only fill what is empty: English written by hand is never overwritten.
    if (node.vi.trim() && !node.en?.trim()) out.push({ path: `${path}.en`, vi: node.vi.trim() });
  } else if (node && typeof node === "object") {
    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith("_")) continue; // system fields
      findMissingEnglish(value, path ? `${path}.${key}` : key, out);
    }
  }
  return out;
}
