import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { site } from "@/site.config";
import { GuidePicture } from "@/components/Content";

type Props = { params: Promise<{ slug: string }> };
const find = async (p: Props) => { const { slug } = await p.params; return site.guides.find((g) => g.slug === slug); };

export const dynamicParams = false;
export const generateStaticParams = () => site.guides.map(({ slug }) => ({ slug }));
export async function generateMetadata(p: Props): Promise<Metadata> {
  const g = await find(p);
  return { title: g?.title, description: g?.summary };
}
export default async function Guide(p: Props) {
  const g = await find(p);
  if (!g) notFound();
  return <article className="band split">
    <div className="prose"><h1>{g.title}</h1><p className="lead">{g.summary}</p>
      {g.sections.map((s) => <section key={s.heading}><h2>{s.heading}</h2><p>{s.text}</p></section>)}
      <p><Link className="btn" href={`/contact?area=${encodeURIComponent(g.area)}`}>Discuss this area</Link></p></div>
    <GuidePicture guide={g} />
  </article>;
}
