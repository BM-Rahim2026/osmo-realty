import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/site.config";
import { listings } from "@/lib/listings";

export const metadata: Metadata = { title: "Areas" };
export default function Areas() {
  return <section className="band dark tall"><h1>Areas we cover</h1>
    <ul className="areas">{site.areas.map((a) => {
      const n = listings.filter((l) => l.area === a.name).length;
      return <li key={a.name}><Link href={`/properties?area=${encodeURIComponent(a.name)}`}>{a.name}</Link><p>{a.note}</p>{n > 0 && <p>{n} {n === 1 ? "property" : "properties"}</p>}</li>;
    })}</ul></section>;
}
