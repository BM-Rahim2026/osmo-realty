import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// One owner, one password (ADMIN_PASSWORD in Vercel). The cookie is signed, so it can't be
// made up, and changing the password signs everyone out.
export const COOKIE = "__Host-owner";
export const HOURS = 12;
export const MIN_LENGTH = 16;

const hash = (s: string) => createHash("sha256").update(s).digest();
const same = (a: string, b: string) => timingSafeEqual(hash(a), hash(b));
type Env = Record<string, string | undefined>;

export const isSetUp = (env: Env = process.env) => (env.ADMIN_PASSWORD ?? "").length >= MIN_LENGTH && !!env.SUPABASE_SECRET_KEY && !!env.SUPABASE_URL;
export const passwordOk = (given: string, env: Env = process.env) => isSetUp(env) && same(given, env.ADMIN_PASSWORD!);

const sign = (exp: string, env: Env) => createHmac("sha256", `${env.SUPABASE_SECRET_KEY}\n${env.ADMIN_PASSWORD}`).update(`owner:${exp}`).digest("hex");
export function newSession(env: Env = process.env, now = Date.now()) {
  const exp = String(now + HOURS * 3600_000);
  return `${exp}.${sign(exp, env)}`;
}
export function sessionOk(value: string | undefined, env: Env = process.env, now = Date.now()) {
  if (!value || !isSetUp(env)) return false;
  const [exp, sig, extra] = value.split(".");
  return extra === undefined && /^\d{13}$/.test(exp) && !!sig && same(sig, sign(exp, env)) && Number(exp) > now;
}

// Slows guessing. It counts per running server, so the long password is the real protection.
const tries = new Map<string, { n: number; until: number }>();
export function tooManyTries(who: string, now = Date.now()) {
  const t = tries.get(who);
  return !!t && t.until > now && t.n >= 8;
}
export function countFailure(who: string, now = Date.now()) {
  if (tries.size > 5000) tries.clear();
  const t = tries.get(who);
  if (t && t.until > now) t.n++; else tries.set(who, { n: 1, until: now + 15 * 60_000 });
}
