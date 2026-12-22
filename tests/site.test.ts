import { test } from "node:test";
import assert from "node:assert/strict";
import { enquirySchema, normalisePhone } from "../lib/enquiry.ts";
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
