import type { Metadata } from "next";
import { site } from "@/site.config";
import { EnquiryForm } from "@/components/EnquiryForm";

export const metadata: Metadata = { title: "Contact" };
export default function Contact() {
  const c = site.contact;
  return <section className="band split"><div><h1>Tell us what you&rsquo;re looking for</h1><p className="lead">Share what you know so far. It&rsquo;s fine to leave the rest blank.</p>
    {c.phone && <p>Call <a href={`tel:${c.phone}`}>{c.phone}</a></p>}{c.email && <p>Email <a href={`mailto:${c.email}`}>{c.email}</a></p>}{c.address && <p>{c.address}</p>}</div>
    <EnquiryForm areas={site.areas.map((a) => a.name)} /></section>;
}
