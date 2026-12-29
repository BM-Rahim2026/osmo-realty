import type { Metadata } from "next";
import Link from "next/link";
import { Steps } from "@/components/Content";
import { site } from "@/site.config";

export const metadata: Metadata = { title: "About" };
export default function About() {
  return <>
    <section className="band"><h1>Property advice that starts with you</h1>
      <p className="lead">{site.about}</p></section>
    <section className="band split bio" id="mostefa">
      <img src="/mostefa.webp" alt="Hadj Mostefa Ben Mostefa in a Dubai showroom" />
      <div><span className="eyebrow">Meet Mostefa</span>
      <h2>Hadj Mostefa Ben Mostefa</h2>
      <p>Mostefa is an independent real estate consultant in Dubai. He handpicks properties for each client and offers straightforward advice on how the options fit their plans and budget.</p>
      <p><Link className="btn" href="/contact">Start a conversation ↗</Link></p></div>
    </section>
    <section className="band tinted"><h2>How we work with you</h2><Steps />
      <p><Link className="btn" href="/contact">Start a conversation</Link></p></section>
  </>;
}
