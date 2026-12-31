// Which leads are ready for the agent. The limits are in site.config.ts.
export type Rules = { minScore: number; maxMonths: number; minBudget: { sale: number; rental: number } };
type Lead = Record<string, any>;

/** What still stops a lead going to the agent. Empty means it qualifies. */
export function notReady(l: Lead, r: Rules): string[] {
  if (l.do_not_contact) return ["asked not to be contacted"];
  if (l.stage === "won" || l.stage === "lost") return ["already closed"];
  const out: string[] = [], budget = l.budget_max_aed == null ? null : Number(l.budget_max_aed);
  if (!l.phone) out.push("no phone number");
  if (!l.purpose) out.push("buying or renting not known");
  if (budget == null) out.push("no budget");
  else if (l.purpose && !(budget >= r.minBudget[l.purpose === "rent" ? "rental" : "sale"])) out.push("budget too low, or typed wrong");
  if (l.timeline_months == null) out.push("no timeline");
  else if (l.timeline_months > r.maxMonths) out.push(`more than ${r.maxMonths} months away`);
  if (!(l.score >= r.minScore)) out.push(`score under ${r.minScore}`);
  return out;
}
