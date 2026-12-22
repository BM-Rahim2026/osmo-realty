import type { Metadata } from "next";
import Link from "next/link";
import { filterListings, listings, type Filters } from "@/lib/listings";
import { ListingCard } from "@/components/ListingCard";
import { Search } from "@/components/Search";

export const metadata: Metadata = { title: "Properties" };

export default async function Properties({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const one = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : undefined);
  const f: Filters = { deal: one("deal"), area: one("area"), beds: one("beds"), max: one("max") };
  if (!listings.length) return <section className="band">
    <h1>Projects</h1>
    <p className="lead">Tell us your budget and preferred area, and we&rsquo;ll suggest projects to compare.</p>
    <p><Link className="btn" href="/contact">Send an enquiry</Link></p>
  </section>;
  const found = filterListings(listings, f);
  return <section className="band">
    <h1>Properties</h1>
    <Search key={JSON.stringify(f)} value={f} />
    <p className="count" role="status">{found.length === 1 ? "1 property" : `${found.length} properties`}</p>
    {found.length ? <div className="grid">{found.map((l) => <ListingCard key={l.slug} listing={l} index={listings.indexOf(l)} />)}</div>
      : <div className="empty"><h2>Nothing matches yet</h2><p>Try a wider search, or tell us what you need and we&rsquo;ll look for you.</p><p><Link className="btn" href="/contact">Send an enquiry</Link> <Link href="/properties">Clear search</Link></p></div>}
  </section>;
}
