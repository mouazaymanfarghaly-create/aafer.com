import HomePage from "./HomePage";
import { FOUNDER_NAME, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "../lib/site";

const title = `${FOUNDER_NAME} | مؤسس منصة عافر`;

export const metadata = {
  title: { absolute: title },
  description: `منصة عافر للفرص التعليمية والتطوعية، أسسها ${FOUNDER_NAME}. ` + SITE_DESCRIPTION,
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
        url: SITE_URL + "/", name: SITE_NAME, alternateName: "AAFER",
        publisher: { "@id": SITE_URL + "/#organization" },
      },
      {
        "@type": "Organization", "@id": SITE_URL + "/#organization",
        name: SITE_NAME, alternateName: "AAFER", url: SITE_URL + "/",
        logo: SITE_URL + "/aafer-logo.png",
        founder: { "@type": "Person", "@id": SITE_URL + "/#founder", name: FOUNDER_NAME },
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
