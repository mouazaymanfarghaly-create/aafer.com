import Link from "next/link";
import SiteHeader from "../../components/SiteHeader";
import { FOUNDER_NAME, FOUNDER_NAME_AR } from "../../lib/site";

export const metadata = { title: "عن المنصة", alternates: { canonical: "/about" } };

export default function About() {
  return (
    <main className="x-page">
      <SiteHeader />

      <section className="x-page-hero">
        <h1>عن عافر</h1>
        <p>منصة تجمع الفرص التعليمية والشبابية في مكان واحد.</p>
      </section>

      <div className="x-page-body">
        <article>
          <h2>من نحن</h2>
          <p>
            «عافر» اسم يلخّص فكرتنا: أن تسعى وتحاول مهما كان الطريق طويلًا.
            نجمع المنح الدراسية والكورسات وفرص التطوع والمسابقات والمؤتمرات،
            ونرتبها لتصل إلى ما يناسبك بسهولة.
          </p>
        </article>

        <article id="founder">
          <h2>مؤسس منصة عافر</h2>
          <p><Link href="/founder">{FOUNDER_NAME_AR}</Link></p>
          <p lang="en" dir="ltr">{FOUNDER_NAME}</p>
        </article>

        <article id="vision">
          <h2>رؤيتنا</h2>
          <p>
            أن يجد كل شاب وفتاة طريقهم إلى العالم، وألا تضيع فرصة على أحد
            لمجرد أنه لم يسمع بها.
          </p>
        </article>

        <article id="mission">
          <h2>رسالتنا</h2>
          <p>
            نقرّب الفرص من أصحابها بمعلومات واضحة، وعرض منظم، ورابط مباشر
            للتقديم الرسمي.
          </p>
        </article>

        <article id="direction">
          <h2>اتجاهنا</h2>
          <p>
            نبدأ من المحتوى العربي، ونطمح أن تكبر عافر لتصبح وجهة يعود إليها
            كل من يريد أن يتعلم ويشارك ويصنع أثرًا.
          </p>
        </article>

        <article id="values">
          <h2>قيمنا</h2>
          <ul>
            <li>السعي: كل خطوة صغيرة تقرّبك.</li>
            <li>الوضوح: معلومة مفهومة بلا تعقيد.</li>
            <li>الإتاحة: المعرفة بالفرص حق للجميع.</li>
          </ul>
        </article>

        <Link href="/#categories" className="x-cta">
          اكتشف الفرص ←
        </Link>
      </div>
    </main>
  );
}
