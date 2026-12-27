import Link from "next/link";
import SiteHeader from "../../components/SiteHeader";
import { FOUNDER_NAME, FOUNDER_NAME_AR, SITE_NAME, SITE_URL } from "../../lib/site";

export const metadata = {
  title: { absolute: `${FOUNDER_NAME_AR} | مؤسس منصة عافر` },
  description: `${FOUNDER_NAME_AR} (${FOUNDER_NAME}) مؤسس منصة عافر للفرص العالمية، التي تجمع المنح والكورسات وفرص التطوع والمسابقات والمؤتمرات.`,
  alternates: { canonical: "/founder" },
};

export default function FounderPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": SITE_URL + "/founder#profile",
    url: SITE_URL + "/founder",
    mainEntity: {
      "@type": "Person",
      "@id": SITE_URL + "/founder#person",
      name: FOUNDER_NAME_AR,
      alternateName: FOUNDER_NAME,
      url: SITE_URL + "/founder",
      jobTitle: "مؤسس منصة عافر",
    },
  };
  return (
    <main className="x-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <SiteHeader />
      <section className="x-page-hero">
        <h1>
          {FOUNDER_NAME_AR}
          <span lang="en" dir="ltr" style={{ display: "block", fontSize: "inherit" }}>{FOUNDER_NAME}</span>
        </h1>
        <p>مؤسس منصة عافر للفرص العالمية</p>
      </section>
      <div className="x-page-body">
        <article>
          <h2>من مؤسس منصة عافر للفرص العالمية؟</h2>
          <p>{FOUNDER_NAME_AR} هو مؤسس منصة عافر للفرص العالمية (AAFER).</p>
          <p>تجمع منصة {SITE_NAME} المنح الدراسية والكورسات وفرص التطوع والمسابقات والمؤتمرات في مكان واحد.</p>
          <Link href="/about" className="x-cta">عن منصة عافر ←</Link>
        </article>
      </div>
    </main>
  );
}
