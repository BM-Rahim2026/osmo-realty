import { cookies } from "next/headers";
import { COOKIE, countFailure, HOURS, isSetUp, newSession, passwordOk, sessionOk, tooManyTries } from "@/lib/admin-auth";
import { actionSchema, Refused, run } from "@/lib/admin-data";

const reply = (status: number, body: object) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const flags = { httpOnly: true, secure: true, sameSite: "lax", path: "/" } as const;

export async function POST(req: Request) {
  // Only this site's own pages may call this.
  const origin = req.headers.get("origin"), host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || URL.parse(origin)?.host !== host || !req.headers.get("content-type")?.startsWith("application/json")) return reply(403, { error: "Not allowed." });
  const raw = await req.text();
  if (raw.length > 30_000) return reply(413, { error: "That is too long." });
  let body: { action?: unknown; password?: unknown };
  try { body = JSON.parse(raw); } catch { return reply(400, { error: "Not understood." }); }
  if (!body || typeof body !== "object") return reply(400, { error: "Not understood." });
  const jar = await cookies();

  if (body.action === "login") {
    if (!isSetUp()) return reply(503, { error: "The owner password hasn't been set up yet." });
    const who = req.headers.get("x-real-ip") ?? "unknown";
    if (tooManyTries(who)) return reply(429, { error: "Too many attempts. Wait 15 minutes and try again." });
    if (typeof body.password !== "string" || !passwordOk(body.password)) {
      countFailure(who);
      console.warn("Dashboard sign-in failed");
      await new Promise((r) => setTimeout(r, 800));
      return reply(401, { error: "That password isn't right." });
    }
    jar.set(COOKIE, newSession(), { ...flags, maxAge: HOURS * 3600 });
    return reply(200, { ok: true });
  }
  if (body.action === "logout") { jar.set(COOKIE, "", { ...flags, maxAge: 0 }); return reply(200, { ok: true }); }

  if (!sessionOk(jar.get(COOKIE)?.value)) return reply(401, { error: "Please sign in again." });
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) return reply(400, { error: "Something in that form isn't right. Check it and try again." });
  try { return reply(200, await run(parsed.data)); }
  catch (e) {
    if (e instanceof Refused) return reply(422, { error: e.message });
    console.error("Dashboard action failed:", parsed.data.action, e instanceof Error ? e.message : "unknown");
    return reply(502, { error: "unclear" });
  }
}
