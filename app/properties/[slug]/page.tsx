import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { site } from "@/site.config";
import { listings, price } from "@/lib/listings";
import { HomeArt } from "@/components/Art";
import { EnquiryForm } from "@/components/EnquiryForm";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => listings.map(({ slug }) => ({ slug }));
const find = async (p: Props["params"]) => { const { slug } = await p; return listings.find((l) => l.slug === slug); };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = await find(params);
  return l ? { title: l.title, description: l.summary } : {};
}

export default async function Property({ params }: Props) {
  const l = await find(params);
  if (!l) notFound();
  return <article className="band">
    <p><Link href="/properties">All properties</Link></p>
    <div className="big pic"><HomeArt listing={l} index={listings.indexOf(l)} />{l.sample && <span className="tag">Sample</span>}</div>
    <div className="split">
      <div>
        <h1>{l.title}</h1><p className="lead">{l.area}</p><p className="price large">{price(l)}</p>
        <dl className="specs"><div><dt>Type</dt><dd>{l.type}</dd></div><div><dt>Bedrooms</dt><dd>{l.beds}</dd></div><div><dt>Bathrooms</dt><dd>{l.baths}</dd></div><div><dt>Size</dt><dd>{l.sqft.toLocaleString("en-US")} sq ft</dd></div></dl>
        <p>{l.summary}</p>
        <h2>Features</h2><ul className="ticks">{l.features.map((f) => <li key={f}>{f}</li>)}</ul>
        {l.permitNumber && <p>Advert permit no. {l.permitNumber}</p>}
        {l.sample && <p className="note">This is a sample listing used to show how the page will look. It isn&rsquo;t for sale or rent.</p>}
      </div>
      <div><h2>Ask about this property</h2><EnquiryForm areas={site.areas.map((a) => a.name)} listing={l.title} area={l.area} deal={l.deal} /></div>
    </div>
  </article>;
}
