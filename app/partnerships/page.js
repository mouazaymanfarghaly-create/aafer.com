import Link from "next/link";
import SiteHeader from "../../components/SiteHeader";

export const metadata = { title: "الشراكات والتعاونات", alternates: { canonical: "/partnerships" } };

export default function Page() {
  return (
    <main className="x-page">
      <SiteHeader />

      <section className="x-page-hero">
        <h1>الشراكات والتعاونات</h1>
        <p>لطلب شراكة أو تعاون، راسلنا من صفحة تواصل معنا.</p>
      </section>

      <div className="x-page-body">
        <Link href="/contact" className="x-cta">تواصل معنا ←</Link>
      </div>
    </main>
  );
}
