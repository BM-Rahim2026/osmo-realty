import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { COOKIE, isSetUp, sessionOk } from "@/lib/admin-auth";

// A plain page outside the public layout: signed out it shows the login, signed in the dashboard.
export async function GET() {
  const file = sessionOk((await cookies()).get(COOKIE)?.value) ? "dashboard" : "login";
  const nonce = randomBytes(16).toString("base64");
  const html = (await readFile(path.join(process.cwd(), "admin", `${file}.html`), "utf8"))
    .replace("<script>", `<script nonce="${nonce}">`).replace("data-ready", `data-ready="${isSetUp()}"`);
  return new Response(html, { headers: {
    "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "referrer-policy": "same-origin",
    "content-security-policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`,
  } });
}
