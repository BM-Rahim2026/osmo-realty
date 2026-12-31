import { test } from "node:test";
import assert from "node:assert/strict";
import { enquirySchema, normalisePhone } from "../lib/enquiry.ts";
import { newSession, passwordOk, sessionOk } from "../lib/admin-auth.ts";
import { actionSchema } from "../lib/admin-data.ts";
import { notReady } from "../lib/qualify.ts";
import { site } from "../site.config.ts";
import { looksLikeBot } from "../lib/bot.ts";
import { allListings, filterListings, publishable } from "../lib/listings.ts";

test("phone numbers are written one way", () => {
  for (const n of ["050 123 4567", "+971 50 123 4567", "00971501234567", "971501234567", "+971 (0)50 123 4567", "501234567"])
    assert.equal(normalisePhone(n), "+971501234567", n);
  assert.equal(normalisePhone("+44 20 7946 0000"), "+442079460000");
  assert.equal(normalisePhone("12"), "");
});
test("an enquiry needs a name, a contact and consent", () => {
  const ok = { full_name: "Test Person", phone: "0501234567", consent: true };
  assert.ok(enquirySchema.safeParse(ok).success);
  assert.ok(!enquirySchema.safeParse({ ...ok, phone: "" }).success);
  assert.ok(!enquirySchema.safeParse({ ...ok, consent: false }).success);
  assert.ok(!enquirySchema.safeParse({ ...ok, full_name: "" }).success);
  assert.ok(!enquirySchema.safeParse({ ...ok, budget: "lots" }).success);
});
test("empty choices are saved as unknown and renters have no financing", () => {
  const v = enquirySchema.parse({ full_name: "Test", email: "A@B.com", purpose: "rent", financing: "cash", area: "", budget: "", timeline: "", consent: true });
  assert.deepEqual([v.email, v.financing, v.areas, v.budget_max_aed, v.timeline_months], ["a@b.com", null, null, null, null]);
});
test("samples disappear at launch and real listings need a permit", () => {
  const real = { ...allListings[0], sample: false };
  assert.equal(publishable(allListings, true).length, 0);
  assert.equal(publishable([real], true).length, 0);
  assert.equal(publishable([{ ...real, permitNumber: "123" }], true).length, 1);
});
test("filters combine", () => {
  assert.equal(filterListings(allListings, { deal: "rent" }).length, 2);
  assert.equal(filterListings(allListings, { deal: "sale", max: "3000000", beds: "3" }).length, 1);
  assert.equal(filterListings(allListings, {}).length, 6);
});
test("bots are stopped, but a broken or slow check lets people through", async () => {
  assert.equal(await looksLikeBot(async () => ({ isBot: true })), true);
  assert.equal(await looksLikeBot(async () => ({ isBot: false })), false);
  assert.equal(await looksLikeBot(async () => { throw new Error("down"); }), false);
  assert.equal(await looksLikeBot(() => new Promise(() => {}), 20), false);
});

test("the owner login can't be forged, reused after expiry or left weak", () => {
  const env = { ADMIN_PASSWORD: "a-long-test-password", SUPABASE_SECRET_KEY: "k", SUPABASE_URL: "u" };
  assert.ok(passwordOk(env.ADMIN_PASSWORD, env));
  assert.ok(!passwordOk("wrong", env));
  assert.ok(!passwordOk("short", { ...env, ADMIN_PASSWORD: "short" }));
  assert.ok(!passwordOk("", { ...env, ADMIN_PASSWORD: undefined }));
  const s = newSession(env, 1.7e12);
  assert.ok(sessionOk(s, env, 1.7e12 + 1000));
  assert.ok(!sessionOk(s, env, 1.7e12 + 13 * 3600_000));
  assert.ok(!sessionOk(s.replace(/^\d/, "9"), env, 1.7e12));
  assert.ok(!sessionOk(s, { ...env, ADMIN_PASSWORD: "another-long-password" }, 1.7e12));
  for (const bad of [undefined, "", ".", "9999999999999.", "9999999999999.x"]) assert.ok(!sessionOk(bad, env));
});
test("the dashboard only accepts known actions and fields", () => {
  assert.ok(!actionSchema.safeParse({ action: "sql", query: "select 1" }).success);
  assert.ok(!actionSchema.safeParse({ action: "edit", id: 1, set: { do_not_contact: false } }).success);
  assert.ok(!actionSchema.safeParse({ action: "reject", id: "1&status=eq.approved" }).success);
  assert.ok(actionSchema.safeParse({ action: "edit", id: 1, set: { purpose: "", budget_max_aed: "2000000" } }).success);
});

test("only realistic, reachable leads are offered to the agent", () => {
  const ok = { phone: "+971500000000", purpose: "investment", budget_max_aed: "2000000", timeline_months: 3, score: 75, stage: "contacted" };
  const why = (x: object) => notReady({ ...ok, ...x }, site.forward);
  assert.deepEqual(why({}), []);
  assert.deepEqual(why({ timeline_months: 0 }), []);
  assert.deepEqual(why({ purpose: "rent", budget_max_aed: 90000 }), []);
  for (const bad of [{ budget_max_aed: 50 }, { budget_max_aed: null }, { phone: null }, { score: 69 }, { score: undefined }, { timeline_months: 7 }, { timeline_months: null }, { purpose: null }, { do_not_contact: true }, { stage: "lost" }])
    assert.equal(why(bad).length, 1, JSON.stringify(bad));
});
