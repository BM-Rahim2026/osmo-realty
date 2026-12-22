import Link from "next/link";
import { HomeArt } from "./Art";
import { price, type Listing } from "@/lib/listings";

export function ListingCard({ listing: l, index }: { listing: Listing; index: number }) {
  return (
    <article className="card">
      <div className="pic"><HomeArt listing={l} index={index} />{l.sample && <span className="tag">Sample</span>}</div>
      <p className="price">{price(l)}</p>
      <h3><Link href={`/properties/${l.slug}`}>{l.title}</Link></h3>
      <p>{l.area}</p>
      <p className="facts">{l.beds} bed · {l.baths} bath · {l.sqft.toLocaleString("en-US")} sq ft</p>
    </article>
  );
}
