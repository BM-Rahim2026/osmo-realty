import Link from "next/link";
import { site } from "@/site.config";
import { listings } from "@/lib/listings";
import { Skyline } from "@/components/Art";
import { Search } from "@/components/Search";
import { ListingCard } from "@/components/ListingCard";
import { GuidePicture, Steps } from "@/components/Content";
import { EnquiryForm } from "@/components/EnquiryForm";

export default function Home() {
  const guide = site.guides[0];
  return <>
    <section className="hero"><Skyline />
      <div className="band heroText"><h1>{site.headline}</h1><p>{site.intro}</p></div>
    </section>
    <div className="band searchBand"><Search /></div>
    {listings.length > 0 && <section className="band">
      <div className="row"><h2>Homes to look at first</h2><Link href="/properties">See all properties</Link></div>
      <div className="grid">{listings.slice(0, 3).map((l, i) => <ListingCard key={l.slug} listing={l} index={i} />)}</div>
    </section>}
    <section className="band tinted"><h2>How we work with you</h2><Steps /></section>
    {guide && <section className="band split feature">
      <GuidePicture guide={guide} />
      <div><h2>{guide.title}</h2><p>{guide.summary}</p><p><Link className="btn" href={`/guides/${guide.slug}`}>Read our notes</Link></p></div>
    </section>}
    <section className="band dark">
      <h2>Start with the neighbourhood</h2>
      <ul className="areas">{site.areas.map((a) => <li key={a.name}><Link href={`/properties?area=${encodeURIComponent(a.name)}`}>{a.name}</Link><p>{a.note}</p></li>)}</ul>
    </section>
    {site.questions.length > 0 && <section className="band"><h2>Questions we hear</h2>
      <div className="faq">{site.questions.map((x) => <details key={x.q}><summary>{x.q}</summary><p>{x.a}</p></details>)}</div></section>}
    <section className="band split tinted" id="enquire">
      <div><h2>Tell us what you&rsquo;re looking for</h2><p>A few details are enough to begin. The more you share, the closer our first suggestions will be.</p></div>
      <EnquiryForm areas={site.areas.map((a) => a.name)} />
    </section>
  </>;
}
