import type { Metadata } from "next";
import { Figtree, Gelasio } from "next/font/google";
import Link from "next/link";
import { site } from "@/site.config";
import { Ask } from "@/components/Ask";
import "./globals.css";

const display = Gelasio({ subsets: ["latin"], variable: "--display" });
const body = Figtree({ subsets: ["latin"], variable: "--body" });

export const metadata: Metadata = {
  title: { default: `${site.name} | Property in ${site.emirate}`, template: `%s | ${site.name}` },
  description: site.description,
  ...(site.url && { metadataBase: new URL(site.url) }),
  ...(!(site.launched && site.legal.licenceNumber) && { robots: { index: false, follow: false } }),
};

const NAV = [["Our approach", "/#approach"], ["Meet us", "/about"], ["Projects", "/properties"], ["Area guides", "/areas"]];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { contact: c, legal, colors } = site;
  const vars = { "--main": colors.main, "--deep": colors.deep, "--accent": colors.accent, "--tint": colors.tint, "--page": colors.page, "--line": colors.line } as React.CSSProperties;
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} style={vars}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {!site.launched && <p className="preview">Design preview · Portraits, properties and prices are illustrative.</p>}
        <header className="band top">
          <Link className="logo" href="/"><img src="/mark.svg" width="43" height="50" alt=""/><span>OSMO<small>REALTY</small></span></Link>
          <nav aria-label="Main">{NAV.map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}<Link className="btn small" href="/contact">Talk to us ↗</Link></nav>
        </header>
        <main id="main">{children}</main>
        <footer className="band foot">
          <div><p className="logo">{site.name}</p><p>Real estate consultants in {site.coverage}</p></div>
          <nav aria-label="Footer">{NAV.map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}<Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><a href="/admin" rel="nofollow">Owner sign in</a></nav>
          <div>
            {c.phone && <p><a href={`tel:${c.phone}`}>{c.phone}</a></p>}
            {c.email && <p><a href={`mailto:${c.email}`}>{c.email}</a></p>}
            {c.address && <p>{c.address}</p>}
            {legal.companyName && <p>{legal.companyName}</p>}
            {legal.licenceNumber && <p>Licence no. {legal.licenceNumber}</p>}
            {legal.registrationNumber && <p>Registration no. {legal.registrationNumber}</p>}
          </div>
        </footer>
        {c.whatsapp && <a className="btn wa" href={`https://wa.me/${c.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener">WhatsApp us</a>}
        {site.questions.length > 0 && <Ask name={site.shortName} questions={site.questions} />}
      </body>
    </html>
  );
}
