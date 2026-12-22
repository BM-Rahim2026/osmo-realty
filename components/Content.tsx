import { site } from "@/site.config";

export const Steps = () => (
  <ol className="steps">{site.steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
);
export const GuidePicture = ({ guide }: { guide: (typeof site.guides)[number] }) => (
  <figure className="guidePic"><img src={guide.image} alt={guide.area} width={1672} height={941} loading="lazy" /><figcaption>{guide.imageNote}</figcaption></figure>
);
