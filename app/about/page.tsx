import type { Metadata } from "next";
import Link from "next/link";
import { Steps } from "@/components/Content";
import { site } from "@/site.config";

export const metadata: Metadata = { title: "About" };
export default function About() {
  return <>
    <section className="band"><h1>Property advice that starts with you</h1>
      <p className="lead">{site.about}</p></section>
    <section className="band tinted"><h2>How we work with you</h2><Steps />
      <p><Link className="btn" href="/contact">Start a conversation</Link></p></section>
  </>;
}
