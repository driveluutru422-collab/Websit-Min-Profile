/**
 * Automatic Vietnamese → English translation of CMS content with Gemini.
 *
 * When a document is published, the Sanity webhook (/api/revalidate) calls
 * translateDocument(). Every bilingual field that has Vietnamese but an empty
 * English column is translated in one Gemini request and written back to the
 * CMS, where it can be reviewed and edited like any other text. Fields that
 * already have English are never touched.
 *
 * Needs (server-side only, never exposed to the browser):
 *   GEMINI_API_KEY     — free key from https://aistudio.google.com/apikey
 *   SANITY_WRITE_TOKEN — Sanity API token with "Editor" rights
 *   GEMINI_MODEL       — optional, defaults to DEFAULT_MODEL
 */
import { createClient } from "@sanity/client";
import { findMissingEnglish } from "./translate-fields";

const DEFAULT_MODEL = "gemini-3.8-flash";
/** Blog posts are written in one language each; nothing to fill there. */
const SKIP_TYPES = new Set(["post", "sanity.imageAsset", "sanity.fileAsset"]);
/** Document types the "translate everything" run goes through. */
export const TRANSLATABLE_TYPES = ["settings", "project", "product", "award", "postCategory"];

export const translationEnabled = () =>
  Boolean(process.env.GEMINI_API_KEY && process.env.SANITY_WRITE_TOKEN && process.env.SANITY_PROJECT_ID);

const SYSTEM_PROMPT = `You translate website copy for the portfolio of a Vietnamese film director and director of photography (DOP), from Vietnamese into natural, polished English.
Input: a JSON array of Vietnamese strings. Output: a JSON array with exactly the same number of items, in the same order, each the English translation of the matching input.
Rules:
- Keep people's names, brand and client names, place names, film titles and camera / lens / software names exactly as written (keep Vietnamese diacritics in names).
- Use film-industry English: "TVC" → "commercial", "MV" → "music video", "đạo diễn hình ảnh" → "cinematographer" or "director of photography", "hậu kỳ" → "post-production".
- Keep the tone, line breaks and roughly the same length. Do not add notes, quotes or explanations.
- If a string is already English, return it unchanged.`;

/**
 * Gemini answers 5xx when it is overloaded ("This model is currently
 * experiencing high demand"). That usually passes within seconds, so those
 * answers are retried a few times before giving up. The waits stay short:
 * the host stops an idle Node.js process after a few minutes.
 * 429 (quota or rate limit used up) is not retried: on the free tier every
 * retry spends one more of the day's few requests.
 */
const RETRY_STATUSES = new Set([500, 502, 503, 504]);
const RETRY_DELAYS_MS = [3_000, 8_000, 20_000];

async function fetchWithRetry(url: string, init: RequestInit): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(90_000) });
    const delay = RETRY_DELAYS_MS[attempt];
    if (res.ok || !RETRY_STATUSES.has(res.status) || delay === undefined) return res;
    await res.body?.cancel();
    console.warn(
      `[translate] Gemini ${res.status}, retrying in ${delay / 1000}s (attempt ${attempt + 2} of ${RETRY_DELAYS_MS.length + 1})`,
    );
    await new Promise((r) => setTimeout(r, delay));
  }
}

async function gemini(texts: string[]): Promise<string[]> {
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const res = await fetchWithRetry(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: JSON.stringify(texts) }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: { type: "ARRAY", items: { type: "STRING" } },
      },
    }),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 400)}`);
  const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const raw = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  const out: unknown = JSON.parse(raw);
  if (!Array.isArray(out) || out.length !== texts.length || out.some((s) => typeof s !== "string" || !s.trim())) {
    throw new Error("Gemini returned an unexpected shape; nothing was written.");
  }
  return out as string[];
}

/** Translates in batches so a long page (many paragraphs) stays within one request's comfort zone. */
export async function translateTexts(texts: string[]): Promise<string[]> {
  const result: string[] = [];
  for (let i = 0; i < texts.length; i += 40) result.push(...(await gemini(texts.slice(i, i + 40))));
  return result;
}

function writeClient() {
  return createClient({
    projectId: process.env.SANITY_PROJECT_ID!,
    dataset: process.env.SANITY_DATASET || "production",
    apiVersion: "2025-01-01",
    token: process.env.SANITY_WRITE_TOKEN,
    useCdn: false,
    perspective: "raw",
  });
}

type Doc = { _id: string; _type: string } & Record<string, unknown>;

/**
 * Fills the empty English fields of one document (its published version, and
 * the open draft too, so publishing that draft later doesn't wipe them).
 * Writing back triggers the webhook again; that second run finds nothing
 * missing and stops, so there is no loop.
 */
export async function translateDocument(id: string): Promise<{ id: string; translated: number }> {
  const client = writeClient();
  const baseId = id.replace(/^drafts\./, "");
  const [published, draft] = await Promise.all([
    client.getDocument<Doc>(baseId),
    client.getDocument<Doc>(`drafts.${baseId}`),
  ]);
  if (!published || SKIP_TYPES.has(published._type)) return { id: baseId, translated: 0 };

  const missing = findMissingEnglish(published);
  if (!missing.length) return { id: baseId, translated: 0 };

  const unique = [...new Set(missing.map((m) => m.vi))];
  const english = await translateTexts(unique);
  const dictionary = new Map(unique.map((vi, i) => [vi, english[i].trim()]));

  const tx = client.transaction();
  tx.patch(baseId, (p) => p.set(Object.fromEntries(missing.map((m) => [m.path, dictionary.get(m.vi)]))));
  if (draft) {
    const draftMissing = findMissingEnglish(draft).filter((m) => dictionary.has(m.vi));
    if (draftMissing.length) {
      tx.patch(draft._id, (p) => p.set(Object.fromEntries(draftMissing.map((m) => [m.path, dictionary.get(m.vi)]))));
    }
  }
  await tx.commit();
  return { id: baseId, translated: missing.length };
}

/** One-off run over every translatable document (e.g. right after importing content). */
export async function translateAll() {
  const client = writeClient();
  const ids = await client.fetch<string[]>(
    `*[_type in $types && !(_id in path("drafts.**"))]._id`,
    { types: TRANSLATABLE_TYPES },
  );
  const results = [];
  for (const id of ids) {
    try {
      const result = await translateDocument(id);
      results.push(result);
      // free-tier friendly: a short pause after each Gemini request
      if (result.translated) await new Promise((r) => setTimeout(r, 4000));
    } catch (error) {
      console.error("[translate]", id, error);
    }
  }
  return results;
}
