import "./style.css";
import VisitTracker from "../components/VisitTracker";
import { GOOGLE_VERIFICATION, SITE_DESCRIPTION, SITE_URL } from "../lib/site";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "عافر | AAFER - منصة الفرص العالمية",
    template: "%s | عافر",
  },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "عافر",
    locale: "ar_AR",
    title: "عافر | AAFER - منصة الفرص العالمية",
    description: SITE_DESCRIPTION,
    images: ["/aafer-logo.png"],
  },
  twitter: { card: "summary_large_image" },
  ...(GOOGLE_VERIFICATION
    ? { verification: { google: GOOGLE_VERIFICATION } }
    : {}),
};

export default function Layout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body><VisitTracker />{children}</body>
    </html>
  );
}
