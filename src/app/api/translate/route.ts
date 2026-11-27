import { after } from "next/server";
import { translateAll, translateDocument, translationEnabled } from "@/lib/translate";

/**
 * Manual translation run, protected by the same secret as the webhook.
 *   POST /api/translate?secret=…&all=1    → every project, product, award… (runs in the background)
 *   POST /api/translate?secret=…&id=<id>  → one document, waits for the result
 * Normally not needed: publishing a document translates it automatically.
 */
export async function POST(request: Request) {
  const params = new URL(request.url).searchParams;
  if (!process.env.REVALIDATE_SECRET || params.get("secret") !== process.env.REVALIDATE_SECRET) {
    return Response.json({ ok: false }, { status: 401 });
  }
  if (!translationEnabled()) {
    return Response.json(
      { ok: false, error: "Set GEMINI_API_KEY, SANITY_WRITE_TOKEN and SANITY_PROJECT_ID first." },
      { status: 503 },
    );
  }

  const id = params.get("id");
  if (id) {
    try {
      return Response.json({ ok: true, ...(await translateDocument(id)) });
    } catch (error) {
      return Response.json({ ok: false, error: String(error) }, { status: 502 });
    }
  }
  if (params.get("all") === "1") {
    after(async () => {
      const results = await translateAll();
      const total = results.reduce((n, r) => n + r.translated, 0);
      console.info(`[translate] all done: ${total} field(s) in ${results.length} document(s)`);
    });
    return Response.json({ ok: true, started: true });
  }
  return Response.json({ ok: false, error: "Pass id=<document id> or all=1" }, { status: 400 });
}
