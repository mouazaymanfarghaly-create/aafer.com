import SiteHeader from "../../components/SiteHeader";
import PartnershipList from "./PartnershipList";

export const dynamic = "force-dynamic";

export const metadata = { title: "الشراكات والتعاونات", alternates: { canonical: "/partnerships" } };

export default function Page() {
  return (
    <main className="x-page" dir="rtl">
      <SiteHeader />
      <section className="x-page-hero">
        <h1>الشراكات والتعاونات</h1>
        <p>اكتشف التعاونات المنشورة على منصة عافر.</p>
      </section>
      <div className="x-page-body">
        <PartnershipList />
        <a href="/contact" className="x-cta">تواصل معنا ←</a>
      </div>
    </main>
  );
}
