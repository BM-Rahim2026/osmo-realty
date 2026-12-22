import { z } from "zod";

/** Turns common ways of writing a number into +9715XXXXXXXX. Returns "" if it can't. */
export function normalisePhone(raw: string) {
  let s = raw.replace(/[\s().-]/g, "");
  if (s.startsWith("00")) s = "+" + s.slice(2);
  else if (/^0\d{8,9}$/.test(s)) s = "+971" + s.slice(1);
  else if (/^5\d{8}$/.test(s)) s = "+971" + s;
  else if (/^971\d{8,9}$/.test(s)) s = "+" + s;
  s = s.replace(/^\+9710/, "+971");
  return /^\+[1-9]\d{7,14}$/.test(s) ? s : "";
}

const blank = (v: unknown) => (v === "" || v === null ? undefined : v);
const text = (max: number) => z.string().trim().max(max);

export const enquirySchema = z.object({
  full_name: text(100).min(2, "Please enter your name."),
  phone: z.preprocess(blank, text(30).optional()),
  email: z.preprocess(blank, z.email("Please check your email address.").max(200).optional()),
  purpose: z.preprocess(blank, z.enum(["live_in", "investment", "rent"]).optional()),
  area: z.preprocess(blank, text(80).optional()),
  budget: z.preprocess(blank, z.coerce.number("Please enter your budget as a number.").positive("Please enter your budget as a number.").max(1e10).optional()),
  timeline: z.preprocess(blank, z.coerce.number().int().min(0).max(24).optional()),
  financing: z.preprocess(blank, z.enum(["cash", "pre_approved", "mortgage_needed"]).optional()),
  message: z.preprocess(blank, text(1500).optional()),
  listing: z.preprocess(blank, text(120).optional()),
  consent: z.literal(true, "Please agree to be contacted so we can reply."),
}).transform((v, ctx) => {
  const phone = v.phone ? normalisePhone(v.phone) : "";
  if (v.phone && !phone) ctx.addIssue({ code: "custom", path: ["phone"], message: "Please check your phone number, including the country code." });
  if (!v.phone && !v.email) ctx.addIssue({ code: "custom", path: ["phone"], message: "Please add a phone number or an email address." });
  const financing = v.purpose === "rent" ? undefined : v.financing;
  const facts = [
    v.listing && `Listing: ${v.listing}`, v.purpose && `Purpose: ${v.purpose}`, v.area && `Area: ${v.area}`,
    v.budget && `Budget: AED ${v.budget}`, v.timeline !== undefined && `Timeline: ${v.timeline} months`,
    financing && `Financing: ${financing}`,
  ].filter(Boolean).join("; ");
  return {
    full_name: v.full_name, phone: phone || null, email: v.email?.toLowerCase() ?? null,
    purpose: v.purpose ?? null, areas: v.area ? [v.area] : null, budget_max_aed: v.budget ?? null,
    timeline_months: v.timeline ?? null, financing: financing ?? null, consent: true,
    content: [v.message, facts && `[${facts}]`].filter(Boolean).join("\n") || "Website enquiry with no message",
  };
});
export type Enquiry = z.output<typeof enquirySchema>;
