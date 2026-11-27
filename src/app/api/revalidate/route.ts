import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { CONTENT_TAG } from "@/lib/content";
import { translateDocument, translationEnabled } from "@/lib/translate";

/**
 * Called by a Sanity webhook whenever content is published:
 * 1. refreshes the site, so changes show up within seconds;
 * 2. if Gemini is configured, fills empty English fields of that document
 *    in the background (see lib/translate.ts). Saving the translation fires
 *    this webhook once more, which refreshes the site with the English text.
 * Webhook URL: https://yourdomain.com/api/revalidate?secret=REVALIDATE_SECRET
 */
export async function POST(request: Request) {
  const secret = new URL(request.url).searchParams.get("secret");
  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return Response.json({ ok: false }, { status: 401 });
  }

  // The webhook sends the published document; we only need its id.
  let id: string | undefined;
  try {
    const body = (await request.json()) as { _id?: unknown };
    if (typeof body?._id === "string") id = body._id;
  } catch {
    // empty or non-JSON body: just revalidate
  }

  // expire: 0 → the very next visitor already gets the fresh content.
  revalidateTag(CONTENT_TAG, { expire: 0 });

  const translating = Boolean(id && translationEnabled());
  if (translating) {
    // Answer Sanity right away; translating can take a few seconds.
    after(async () => {
      try {
        const result = await translateDocument(id!);
        if (result.translated) console.info(`[translate] ${result.id}: ${result.translated} field(s) translated`);
      } catch (error) {
        console.error("[translate] failed for", id, error);
      }
    });
  }
  return Response.json({ ok: true, revalidated: CONTENT_TAG, translating });
}
