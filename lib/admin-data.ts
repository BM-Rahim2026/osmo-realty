import { z } from "zod";
import { site } from "../site.config.ts";
import { normalisePhone } from "./enquiry.ts";
import { notReady } from "./qualify.ts";

// Everything the owner's dashboard may do. The browser can only ask for these actions.
const id = z.number().int().positive();
const text = (max: number) => z.string().trim().max(max);
const date = z.union([z.literal(""), z.iso.date()]);
const empty = <T extends z.ZodType>(s: T) => z.union([z.literal("").transform(() => null), s]);
const channel = z.enum(["phone", "whatsapp", "email", "meeting"]);

export const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("load") }),
  z.object({ action: z.literal("history"), id }),
  z.object({ action: z.literal("approve"), id, was: z.string().max(10_000), content: text(5000).min(1) }),
  z.object({ action: z.literal("reject"), id }),
  z.object({ action: z.literal("sent"), id, channel }),
  z.object({ action: z.literal("addTask"), title: text(300).min(1), who: z.enum(["owner", "manager", "sales"]), due: date }),
  z.object({ action: z.literal("taskDone"), id }),
  z.object({ action: z.literal("contact"), id, direction: z.enum(["inbound", "outbound"]), channel, content: text(3000).min(1), next: text(200), on: date }),
  z.object({ action: z.literal("edit"), id, set: z.strictObject({
    purpose: empty(z.enum(["live_in", "investment", "rent"])), budget_max_aed: empty(z.coerce.number().positive().max(1e11)),
    timeline_months: empty(z.coerce.number().int().min(0).max(600)), financing: empty(z.enum(["cash", "pre_approved", "mortgage_needed"])),
    stage: z.enum(["new", "contacted", "qualified", "viewing", "negotiating", "won", "lost"]), notes: empty(text(5000)),
    areas: z.array(text(100).min(1)).max(30),
  }).partial().refine((s) => Object.keys(s).length > 0) }),
  z.object({ action: z.literal("optOut"), id }),
  z.object({ action: z.literal("forwarded"), id }),
  z.object({ action: z.literal("addLead"), name: text(120).min(1), phone: text(40), email: z.union([z.literal(""), z.email().max(200)]), source: text(100), notes: text(3000), agreed: z.literal(true) }),
]);
export type Action = z.infer<typeof actionSchema>;

/** A message that is safe to show the owner. */
export class Refused extends Error {}
type Row = Record<string, any>;
type Env = Record<string, string | undefined>;

async function db(method: string, path: string, body?: object, env: Env = process.env) {
  const key = env.SUPABASE_SECRET_KEY!;
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    method, cache: "no-store", signal: AbortSignal.timeout(10_000), body: body && JSON.stringify(body),
    headers: { "content-type": "application/json", apikey: key, prefer: method === "GET" ? "count=exact" : "return=representation", ...(key.startsWith("eyJ") && { authorization: `Bearer ${key}` }) },
  });
  if (!res.ok) {
    const e = (await res.json().catch(() => ({}))) as Row;
    if (e.code === "23505") throw new Refused("Someone with that phone or email is already in your leads.");
    if (e.code === "P0001") throw new Refused(String(e.message)); // our own database rules
    if (e.code === "23514") throw new Refused("Those details don't fit together. Check the budget and dates.");
    throw new Error(`database ${res.status} ${e.code ?? ""}`);
  }
  const rows = (await res.json()) as Row[];
  return Object.assign(rows, { total: Number(res.headers.get("content-range")?.split("/")[1]) || rows.length });
}
const now = () => new Date().toISOString();
const due = (d: string) => (d ? `${d}T09:00:00+04:00` : null); // 9am in Dubai
const changed = (rows: Row[]) => ({ n: rows.length });

// The main change is already saved when these run, so a failure here must say so.
async function then(steps: () => Promise<unknown>, note: string) {
  try { await steps(); return {}; } catch (e) { console.error("Dashboard follow-up step failed:", e instanceof Error ? e.message : "unknown"); return { note }; }
}

export async function run(a: Action): Promise<object> {
  switch (a.action) {
    case "load": {
      const [leads, scores, drafts, tasks, passed] = await Promise.all([
        db("GET", "leads?select=*&order=created_at.desc&limit=500"),
        db("GET", "lead_scores?select=id,score,band,missing,overdue,deal_type,last_inbound_at&limit=1000"),
        db("GET", "approvals?select=*&or=(status.eq.pending,and(status.eq.approved,sent_at.is.null))&order=created_at&limit=200"),
        db("GET", "tasks?select=*&done_at=is.null&order=due_at.asc.nullslast,id&limit=200"),
        db("GET", "interactions?select=lead_id,happened_at&channel=eq.agent&order=happened_at.desc&limit=1000"),
      ]);
      const ids = [...new Set(drafts.map((d) => d.lead_id).filter(Boolean))];
      const said = ids.length ? await db("GET", `interactions?select=lead_id,content&direction=eq.inbound&lead_id=in.(${ids.join(",")})&order=happened_at.desc&limit=1000`) : [];
      const by = new Map(scores.map((s) => [s.id, s]));
      const all = leads.map((l): Row => ({ ...l, ...by.get(l.id), last_message: said.find((m) => m.lead_id === l.id)?.content?.slice(0, 300) ?? null, forwarded_at: passed.find((m) => m.lead_id === l.id)?.happened_at ?? null }))
        .map((l): Row => ({ ...l, not_ready: notReady(l, site.forward) }));
      all.sort((x, y) => (y.score ?? -1) - (x.score ?? -1));
      return { total: leads.total, leads: all, drafts: [...drafts], tasks: [...tasks], agent: normalisePhone(process.env.AGENT_WHATSAPP ?? "") };
    }
    case "history": return { messages: [...await db("GET", `interactions?select=happened_at,direction,channel,content&lead_id=eq.${a.id}&order=happened_at.desc&limit=50`)] };
    case "approve": {
      const pending = `approvals?id=eq.${a.id}&status=eq.pending`;
      const [row] = await db("GET", `${pending}&select=content`);
      if (!row || row.content !== a.was) return { n: 0 };
      const text = a.content === a.was.trim() ? a.was : a.content;
      if (text !== a.was) await db("PATCH", pending, { content: text });
      const done = await db("PATCH", pending, { status: "approved" });
      // If the wording changed in between, the owner never saw it: take the approval back.
      if (done[0] && done[0].content !== text) { await db("PATCH", `approvals?id=eq.${a.id}&sent_at=is.null`, { status: "pending" }); return { n: 0 }; }
      return changed(done);
    }
    case "reject": return changed(await db("PATCH", `approvals?id=eq.${a.id}&status=neq.rejected&sent_at=is.null`, { status: "rejected" }));
    case "sent": {
      const [row] = await db("PATCH", `approvals?id=eq.${a.id}&status=eq.approved&sent_at=is.null`, { sent_at: now() });
      if (!row) return { n: 0 };
      if (!row.lead_id) return { n: 1 };
      return { n: 1, ...await then(async () => {
        await db("POST", "interactions", { lead_id: row.lead_id, direction: "outbound", channel: a.channel, content: row.content });
        const [s] = await db("GET", `lead_scores?select=score&id=eq.${row.lead_id}`);
        const days = s?.score >= 70 ? 1 : s?.score >= 40 ? 3 : 14;
        await db("PATCH", `leads?id=eq.${row.lead_id}&stage=eq.new`, { stage: "contacted" });
        await db("PATCH", `leads?id=eq.${row.lead_id}`, { next_action: "Follow up if no reply", next_action_at: new Date(Date.now() + days * 864e5).toISOString() });
      }, "Marked as sent, but the lead's history or follow-up date wasn't fully updated. Open the lead and check.") };
    }
    case "addTask": return changed(await db("POST", "tasks", { title: a.title, assigned_to: a.who, due_at: due(a.due) }));
    case "taskDone": return changed(await db("PATCH", `tasks?id=eq.${a.id}&done_at=is.null`, { done_at: now() }));
    case "contact": {
      const added = await db("POST", "interactions", { lead_id: a.id, direction: a.direction, channel: a.channel, content: a.content });
      return { ...changed(added), ...await then(async () => {
        await db("PATCH", `leads?id=eq.${a.id}&stage=eq.new`, { stage: "contacted" });
        await db("PATCH", `leads?id=eq.${a.id}`, { next_action: a.next || null, next_action_at: due(a.on) });
      }, "The contact was logged, but the next action wasn't saved. Open the lead and check.") };
    }
    case "edit": return changed(await db("PATCH", `leads?id=eq.${a.id}`, { ...a.set, ...(a.set.areas && { areas: a.set.areas.length ? a.set.areas : null }) }));
    case "optOut": {
      const done = await db("PATCH", `leads?id=eq.${a.id}`, { do_not_contact: true, next_action: null, next_action_at: null });
      return { ...changed(done), ...await then(() => db("PATCH", `approvals?lead_id=eq.${a.id}&sent_at=is.null&status=neq.rejected`, { status: "rejected" }), "Marked as do not contact, but some drafts are still open. Reject them yourself.") };
    }
    case "forwarded": {
      // The owner has already sent it on WhatsApp. This only records it.
      const [[l], [s], before] = await Promise.all([
        db("GET", `leads?select=*&id=eq.${a.id}`), db("GET", `lead_scores?select=score&id=eq.${a.id}`),
        db("GET", `interactions?select=id&lead_id=eq.${a.id}&channel=eq.agent&limit=1`),
      ]);
      if (!l || before.length) return { n: 0 };
      const why = notReady({ ...l, ...s }, site.forward);
      if (why.length) throw new Refused(`This lead isn't ready for the agent: ${why.join(", ")}.`);
      await db("POST", "interactions", { lead_id: a.id, direction: "outbound", channel: "agent", content: "Lead details forwarded to the agent on WhatsApp. This was not a message to the client." });
      const tomorrow = new Date(Date.now() + 28 * 3600_000).toISOString().slice(0, 10); // tomorrow's date in Dubai
      return { n: 1, ...await then(async () => {
        await db("PATCH", `leads?id=eq.${a.id}&stage=in.(new,contacted)`, { stage: "qualified" });
        await db("PATCH", `leads?id=eq.${a.id}`, { next_action: "Check the agent has contacted them", next_action_at: due(tomorrow) });
      }, "Recorded as forwarded, but the reminder wasn't saved. Open the lead and check.") };
    }
    case "addLead": {
      const phone = a.phone ? normalisePhone(a.phone) : "";
      if (a.phone && !phone) throw new Refused("That phone number doesn't look right.");
      if (!phone && !a.email) throw new Refused("Add a phone number or an email.");
      return changed(await db("POST", "leads", { full_name: a.name, phone: phone || null, email: a.email.toLowerCase() || null, source: a.source || null, notes: a.notes || null, consent_at: now(), next_action: "Send first reply", next_action_at: now() }));
    }
  }
}
