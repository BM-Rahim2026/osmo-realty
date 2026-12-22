"use client";
import Link from "next/link";
import { useRef, useState } from "react";

// Prepared answers from site.config.ts. No AI, and nothing typed here is stored.
export function Ask({ name, questions }: { name: string; questions: { q: string; a: string }[] }) {
  const box = useRef<HTMLDialogElement>(null);
  const [picked, setPicked] = useState<{ q: string; a: string } | null>(null);
  const close = () => box.current?.close();
  return <>
    <button className="btn small askBtn" onClick={() => box.current?.showModal()}>Ask {name}</button>
    <dialog className="ask" ref={box} aria-labelledby="ask-title" onClick={(e) => e.target === box.current && close()}>
      <div className="row"><h2 id="ask-title">How can we help?</h2><button className="close" onClick={close}>Close</button></div>
      <p>Choose a question to see our answer.</p>
      <ul>{questions.map((x) => <li key={x.q}><button className="btn small topic" aria-pressed={picked?.q === x.q} onClick={() => setPicked(x)}>{x.q}</button></li>)}</ul>
      <div className="answer" aria-live="polite">{picked && <p>{picked.a}</p>}</div>
      <Link className="btn" href={picked ? `/contact?topic=${encodeURIComponent(picked.q)}` : "/contact"} onClick={close}>Talk to a consultant</Link>
    </dialog>
  </>;
}
