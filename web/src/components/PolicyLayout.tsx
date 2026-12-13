import Link from "next/link";
import type { ReactNode } from "react";
import Icon from "./Icon";

export type PolicySection = { id: string; title: string; body: ReactNode };

/** Reference "paper" layout: crumb, H1, lead, dated line, titled sections and an "On this page" aside. */
export default function PolicyLayout({
  crumb,
  h1,
  lead,
  sections,
}: {
  crumb: string;
  h1: string;
  lead: ReactNode;
  sections: PolicySection[];
}) {
  return (
    <div className="wrap page-wrap policy">
      <div className="crumb">
        <Link href="/">Home</Link>
        <i><Icon name="down" size={15} /></i>
        <span>{crumb}</span>
      </div>
      <div className="paper">
        <article>
          <h1>{h1}</h1>
          <p className="lead">{lead}</p>
          <small>Last updated {new Date().getFullYear()}</small>
          {sections.map((s) => (
            <section id={s.id} key={s.id}>
              <h2>{s.title}</h2>
              {s.body}
            </section>
          ))}
        </article>
        <aside>
          <h3>On this page</h3>
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`}>{s.title}</a>
          ))}
          <div className="questions">
            Need help?
            <Link className="link" href="/contact">Contact support</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
