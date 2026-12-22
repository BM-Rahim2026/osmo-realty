import Link from "next/link";
export default function NotFound() {
  return <section className="band"><h1>We can&rsquo;t find that page</h1><p>The property may no longer be available.</p><p><Link className="btn" href="/properties">See all properties</Link></p></section>;
}
