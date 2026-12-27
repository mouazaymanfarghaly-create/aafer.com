import Link from "next/link";
import SiteHeader from "./SiteHeader";

export default function SectionIndex({ title, intro, base, sections, counts, unit }) {
  return (
    <main className="aafer-home" dir="rtl">
      <SiteHeader />
      <section className="x-categories">
        <Link href="/">← الرئيسية</Link>
        <div className="section-heading">
          <div>
            <h1>{title}</h1>
            <p>{intro}</p>
          </div>
        </div>
        <div className="x-grid">
          {sections.map(({ id, title }) => (
            <Link key={id} href={`${base}/${id}`} className="x-card">
              <span className="x-card-text">
                <strong>{title}</strong>
                {counts && <small>{(counts[id] || 0).toLocaleString("en-US")} {unit}</small>}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
