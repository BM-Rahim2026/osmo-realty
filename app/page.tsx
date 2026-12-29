import Link from "next/link";
import { site } from "@/site.config";
import { listings } from "@/lib/listings";


import { ListingCard } from "@/components/ListingCard";
import { GuidePicture, Steps } from "@/components/Content";
import { EnquiryForm } from "@/components/EnquiryForm";

export default function Home() {
  const guide = site.guides[0];
  return <>
    <section className="portrait">
      <div className="intro">
        <span className="eyebrow">Real estate consultants · Dubai, UAE</span>
        <h1>Two advisors.<br/><em>One conversation.</em></h1>
        <p>{site.intro}</p>
        <div className="actions"><Link className="btn" href="#enquire">Plan a consultation &nbsp; ↗</Link><Link href="/about">Meet us</Link></div>
      </div>
      <figure className="advisorPhoto">
        <img src="/mostefa.webp" alt="Hadj Mostefa Ben Mostefa beside a scale model in a property showroom" fetchPriority="high" />
        <figcaption><Link href="/about#mostefa">Hadj Mostefa Ben Mostefa ↗</Link><span>Real estate consultant</span></figcaption>
      </figure>
    </section>
    <section id="approach" className="band method"><span className="eyebrow">Our approach</span><h2>How we work <em>with you</em></h2><Steps /></section>
    {guide && <section className="band split feature">
      <GuidePicture guide={guide} />
      <div><span className="eyebrow">Field notes &nbsp; / &nbsp; Dubai</span><h2>{guide.title}</h2><p>{guide.summary}</p><p><Link className="btn" href={`/guides/${guide.slug}`}>Read our notes</Link></p></div>
    </section>}
    {listings.length > 0 && <section className="band">
      <div className="row"><h2>Selected projects</h2><Link href="/properties">Explore projects →</Link></div>
      <div className="grid">{listings.slice(0, 3).map((l, i) => <ListingCard key={l.slug} listing={l} index={i} />)}</div>
    </section>}
    <section className="band dark">
      <h2>Explore Dubai by neighbourhood</h2>
      <ul className="areas">{site.areas.map((a) => <li key={a.name}><Link href={`/properties?area=${encodeURIComponent(a.name)}`}>{a.name}</Link><p>{a.note}</p></li>)}</ul>
    </section>
    {site.questions.length > 0 && <section className="band questions"><h2>Questions we hear</h2>
      <div className="faq">{site.questions.map((x) => <details key={x.q}><summary>{x.q}</summary><p>{x.a}</p></details>)}</div></section>}
    <section className="band split tinted" id="enquire">
      <div><h2>Tell us what you&rsquo;re looking for</h2><p>Share a project you’re considering or a question you’re stuck on. We’ll use it to start our conversation.</p></div>
      <EnquiryForm areas={site.areas.map((a) => a.name)} />
    </section>
  </>;
}
