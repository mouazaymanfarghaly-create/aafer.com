import HomePage from "./HomePage";
import { FOUNDER_NAME, FOUNDER_NAME_AR, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "../lib/site";

const title = `منصة عافر للفرص العالمية | المؤسس ${FOUNDER_NAME_AR}`;

export const metadata = {
  title: { absolute: title },
  description: `منصة عافر للفرص التعليمية والتطوعية، أسسها ${FOUNDER_NAME_AR} (${FOUNDER_NAME}). ` + SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", siteName: SITE_NAME, locale: "ar_AR",
    title, description: SITE_DESCRIPTION, images: ["/aafer-logo.png"],
  },
};

export default function Page() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite", "@id": SITE_URL + "/#website",
        url: SITE_URL + "/", name: SITE_NAME, alternateName: ["AAFER", "منصة عافر للفرص العالمية"],
        publisher: { "@id": SITE_URL + "/#organization" },
      },
      {
        "@type": "Organization", "@id": SITE_URL + "/#organization",
        name: SITE_NAME, alternateName: ["AAFER", "منصة عافر للفرص العالمية"], url: SITE_URL + "/",
        logo: SITE_URL + "/aafer-logo.png",
        founder: { "@type": "Person", "@id": SITE_URL + "/founder#person", name: FOUNDER_NAME_AR, alternateName: FOUNDER_NAME, url: SITE_URL + "/founder" },
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <HomePage />
    </>
  );
}
