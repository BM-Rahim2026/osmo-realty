import { checkBotId } from "botid/server";
import { looksLikeBot } from "@/lib/bot";
import { enquirySchema } from "@/lib/enquiry";

const reply = (status: number, body: object) => Response.json(body, { status });
const FAILED = "Sorry, we couldn't send your enquiry. Please try again shortly.";

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && URL.parse(origin)?.host !== host) return reply(403, { error: FAILED });

  const raw = await req.text();
  if (raw.length > 10_000) return reply(413, { error: "That message is too long." });
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw); } catch { return reply(400, { error: FAILED }); }
  if (!body || typeof body !== "object") return reply(400, { error: FAILED });

  // Hidden field that bots fill in. Autofill can fill it too, so never pretend it was saved:
  // the form clears the field and asks the person to send again.
  if (body.hp_check) {
    console.warn("Enquiry not saved: hidden field was filled");
    return reply(400, { error: "That didn't go through. Please press Send enquiry once more.", field: "hp_check" });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    console.info("Enquiry not saved: check failed on", String(issue.path[0] ?? "form"));
    return reply(400, { error: issue.message, field: String(issue.path[0] ?? "") });
  }

  if (await looksLikeBot(() => checkBotId({ advancedOptions: { checkLevel: "basic" } }))) {
    console.warn("Enquiry not saved: looked automated");
    return reply(403, { error: "We couldn't confirm this came from a person, so it wasn't sent. Please refresh the page and try again." });
  }

  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    console.error("Enquiry form is not connected: set SUPABASE_URL and SUPABASE_SECRET_KEY");
    return reply(503, { error: "Our enquiry form isn't switched on yet, so nothing was sent." });
  }
  try {
    const res = await fetch(`${url}/rest/v1/rpc/submit_enquiry`, {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(10_000),
      headers: { "content-type": "application/json", apikey: key, ...(key.startsWith("eyJ") && { authorization: `Bearer ${key}` }) },
      body: JSON.stringify({ p: parsed.data }),
    });
    if (!res.ok) { console.error("Saving enquiry failed with status", res.status); return reply(502, { error: FAILED }); }
    if ((await res.json()) === "rate_limited") return reply(429, { error: "We already have your enquiries. We'll be in touch soon." });
    console.info("Enquiry saved");
    return reply(200, { ok: true });
  } catch (e) {
    console.error("Saving enquiry failed:", e instanceof Error ? e.name : "unknown");
    return reply(502, { error: FAILED });
  }
}
