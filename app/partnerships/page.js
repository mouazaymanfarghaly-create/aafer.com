import Link from "next/link";
import SiteHeader from "../../components/SiteHeader";

export const metadata = { title: "الشراكات والتعاونات | عافر AAFER" };

export default function Page() {
  return (
    <main className="x-page">
      <SiteHeader />

      <section className="x-page-hero">
        <h1>الشراكات والتعاونات</h1>
        <p>سنضيف وسائل التواصل هنا قريبًا.</p>
      </section>

      <div className="x-page-body">
        <Link href="/" className="x-cta">العودة للرئيسية ←</Link>
      </div>
    </main>
  );
}
