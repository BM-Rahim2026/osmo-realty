"use client";
import { useState } from "react";

export function EnquiryForm({ areas, listing, area, deal, message }: { areas: string[]; message?: string; listing?: string; area?: string; deal?: "sale" | "rent" }) {
  const [purpose, setPurpose] = useState(deal === "rent" ? "rent" : "");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<{ error: string; field?: string } | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState("sending"); setError(null);
    try {
      // The bot check runs inside fetch, so limit the wait here as well.
      const slow = new Promise<never>((_, no) => setTimeout(() => no(new Error("slow")), 20_000));
      const res = await Promise.race([slow, fetch("/api/enquiry", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...data, consent: data.consent === "on", listing }),
      })]);
      if (res.ok) return setState("sent");
      const reply = await res.json().catch(() => null);
      // The firewall's own "too many" page has no message for people, so supply one.
      const problem: { error: string; field?: string } = typeof reply?.error === "string" ? reply : { error: res.status === 429
        ? "That's a lot of enquiries in a short time. Please wait 10 minutes and try again."
        : "Sorry, we couldn't send your enquiry. Please try again shortly." };
      setError(problem);
      const field = form.querySelector<HTMLInputElement>(`[name="${problem.field}"]`);
      if (problem.field === "hp_check") { if (field) field.value = ""; }
      else field?.focus();
    } catch (e) {
      setError({ error: !navigator.onLine ? "You seem to be offline. Please try again."
        : e instanceof Error ? "We couldn't confirm your enquiry was sent. Please try again."
        : "Our spam check couldn't load, so your enquiry wasn't sent. Please refresh the page, or turn off your ad blocker for this site, and try again." });
    }
    setState("idle");
  }

  if (state === "sent") return (
    <div className="form done" role="status"><h3>Thank you, we have your enquiry</h3><p>We&rsquo;ll reply using the details you gave us.</p></div>
  );
  const bad = (n: string) => (error?.field === n ? { "aria-invalid": true, "aria-describedby": "form-error" } : {});
  return (
    <form className="form" onSubmit={submit} noValidate>
      <label className="wide">Your name<input name="full_name" autoComplete="name" required {...bad("full_name")} /></label>
      <label>Phone or WhatsApp<input name="phone" type="tel" autoComplete="tel" placeholder="+971" {...bad("phone")} /></label>
      <label>Email<input name="email" type="email" autoComplete="email" {...bad("email")} /></label>
      <label>I&rsquo;m looking to
        <select name="purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)}>
          <option value="">Not sure yet</option><option value="live_in">Buy a home to live in</option>
          <option value="investment">Buy as an investment</option><option value="rent">Rent</option>
        </select></label>
      <label>Preferred area
        <select name="area" defaultValue={area ?? ""}><option value="">Any area</option>{areas.map((a) => <option key={a}>{a}</option>)}</select></label>
      <label>{purpose === "rent" ? "Yearly budget (AED)" : "Budget up to (AED)"}<input name="budget" type="number" inputMode="numeric" min="1" {...bad("budget")} /></label>
      <label>When
        <select name="timeline" defaultValue=""><option value="">Not sure yet</option><option value="1">Within a month</option>
          <option value="3">1 to 3 months</option><option value="6">3 to 6 months</option><option value="12">Later</option></select></label>
      {purpose !== "rent" && <label className="wide">How would you pay?
        <select name="financing" defaultValue=""><option value="">Not sure yet</option><option value="cash">Cash</option>
          <option value="pre_approved">Mortgage, already pre-approved</option><option value="mortgage_needed">Mortgage, not arranged yet</option></select></label>}
      <label className="wide">Message<textarea name="message" rows={3} maxLength={1500} defaultValue={message} /></label>
      <div className="trap" aria-hidden="true"><label>Leave this empty<input name="hp_check" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" data-bwignore /></label></div>
      <label className="wide check"><input name="consent" type="checkbox" required {...bad("consent")} />
        <span>I agree to be contacted about this enquiry. See our <a href="/privacy">privacy notice</a>.</span></label>
      {error && <p id="form-error" className="wide error" role="alert">{error.error}</p>}
      <button className="btn wide" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send enquiry"}</button>
    </form>
  );
}
