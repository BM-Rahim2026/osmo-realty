import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/site.config";

export const metadata: Metadata = { title: "About" };
export default function About() {
  return <>
    <section className="band"><h1>Property advice that starts with you</h1>
      <p className="lead">{site.name} helps people buy, rent and invest in property in {site.emirate}. We begin with how you want to live or what you want to earn, then look for the homes that fit.</p></section>
    <section className="band tinted"><h2>How we work</h2>
      <ol className="steps"><li><h3>We listen</h3><p>You tell us the area, budget and timing that suit you.</p></li><li><h3>We shortlist</h3><p>We suggest a small number of homes and explain why each one fits.</p></li><li><h3>We view</h3><p>You see the places you like and ask anything you want.</p></li><li><h3>We see it through</h3><p>We stay with you through the offer, paperwork and handover.</p></li></ol>
      <p><Link className="btn" href="/contact">Start a conversation</Link></p></section>
  </>;
}
