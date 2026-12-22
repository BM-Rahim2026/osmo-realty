import Link from "next/link";
import { site } from "@/site.config";
import { listings } from "@/lib/listings";
import { Skyline } from "@/components/Art";
import { Search } from "@/components/Search";
import { ListingCard } from "@/components/ListingCard";
import { EnquiryForm } from "@/components/EnquiryForm";

export default function Home() {
  return <>
    <section className="hero"><Skyline />
      <div className="band heroText"><h1>{site.headline}</h1><p>{site.intro}</p></div>
    </section>
    <div className="band searchBand"><Search /></div>
    {listings.length > 0 && <section className="band">
      <div className="row"><h2>Homes to look at first</h2><Link href="/properties">See all properties</Link></div>
      <div className="grid">{listings.slice(0, 3).map((l, i) => <ListingCard key={l.slug} listing={l} index={i} />)}</div>
    </section>}
    <section className="band dark">
      <h2>Start with the neighbourhood</h2>
      <ul className="areas">{site.areas.map((a) => <li key={a.name}><Link href={`/properties?area=${encodeURIComponent(a.name)}`}>{a.name}</Link><p>{a.note}</p></li>)}</ul>
    </section>
    <section className="band split" id="enquire">
      <div><h2>Tell us what you&rsquo;re looking for</h2><p>A few details are enough to begin. The more you share, the closer our first suggestions will be.</p></div>
      <EnquiryForm areas={site.areas.map((a) => a.name)} />
    </section>
  </>;
}
