"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "../lib/firebase";

const categories = [
  { id: "scholarship", title: "المنح الدراسية", subtitle: "حقق حلمك بالدراسة", icon: "🏛️" },
  { id: "course", title: "الكورسات", subtitle: "تعلم وطوّر مهاراتك", icon: "💻" },
  { id: "volunteering", title: "التطوع", subtitle: "كن جزءًا من التغيير", icon: "🤝" },
  { id: "competition", title: "المسابقات", subtitle: "نافس وحقق إنجازات", icon: "🏆" },
  { id: "initiative", title: "المبادرات", subtitle: "أطلق أفكارك", icon: "💡" },
  { id: "conference", title: "المؤتمرات", subtitle: "شارك وتعلّم", icon: "👥" },
];

const fallbackImages = {
  scholarship: "/opportunity-mit.webp",
  course: "/opportunity-google-course.webp",
  volunteering: "/opportunity-volunteering.webp",
  competition: "/opportunity-volunteering.webp",
  initiative: "/opportunity-volunteering.webp",
  conference: "/opportunity-volunteering.webp",
};

function getCategoryLabel(category) {
  return categories.find((item) => item.id === category)?.title || "فرصة";
}

function formatDate(value) {
  if (!value) return "غير محدد";
  if (typeof value === "string") return value;

  if (value?.toDate) {
    return value.toDate().toLocaleDateString("ar-EG");
  }

  return "غير محدد";
}

export default function HomePage() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    let active = true;

    async function loadOpportunities() {
      try {
        const opportunitiesQuery = query(
          collection(db, "opportunities"),
          where("status", "==", "published")
        );

        const snapshot = await getDocs(opportunitiesQuery);

        const items = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        items.sort((a, b) => {
          const dateA = a.createdAt?.toDate?.()?.getTime?.() || 0;
          const dateB = b.createdAt?.toDate?.()?.getTime?.() || 0;
          return dateB - dateA;
        });

        if (active) setOpportunities(items);
      } catch (err) {
        console.error("Homepage opportunities error:", err);
        if (active) {
          setError("تعذر تحميل الفرص حاليًا. حاول تحديث الصفحة.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOpportunities();

    return () => {
      active = false;
    };
  }, []);

  const filteredOpportunities = useMemo(() => {
    const term = search.trim().toLowerCase();

    return opportunities.filter((item) => {
      const category = item.category || item.type || "";
      const matchesCategory =
        activeCategory === "all" || category === activeCategory;

      const searchableText = [
        item.title,
        item.description,
        item.country,
        item.funding,
        item.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesCategory && (!term || searchableText.includes(term));
    });
  }, [opportunities, search, activeCategory]);

  const latestOpportunities = filteredOpportunities.slice(0, 3);

  return (
    <main className="aafer-home" dir="rtl">
      <header className="site-header">
        <div className="header-inner">
          <Link href="/" className="brand" aria-label="عافر - الرئيسية">
            <img src="/aafer-logo-reference.webp" alt="عافر AAFER" />
          </Link>

          <nav className="main-nav">
            <a className="active" href="#home">الرئيسية</a>
            <a href="#categories">الفرص</a>
            <a href="#about">عن عافر</a>
            <a href="#blog">المدونة</a>
            <a href="#faq">الأسئلة الشائعة</a>
            <a href="#contact">تواصل معنا</a>
          </nav>

          <div className="header-actions">
            <button
              className="language-button"
              type="button"
              aria-label="اللغة الإنجليزية"
              onClick={() => alert("النسخة الإنجليزية قيد التجهيز")}
            >
              EN <span>◎</span>
            </button>
            <Link href="/admin" className="login-button">
              تسجيل الدخول <span>♙</span>
            </Link>
          </div>
        </div>
      </header>

      <section className="hero-section" id="home">
        <div className="hero-background">
          <img
            src="/aafer-hero-books-globe.webp"
            alt="كتب وقبعة تخرج وكرة أرضية"
          />
        </div>

        <div className="hero-content">
          <div className="hero-copy">
            <p className="hero-kicker">منصة الفرص العالمية</p>
            <h1>عافر</h1>
            <h2>فرصتك إلى العالم</h2>
            <p className="hero-description">
              منح دراسية • كورسات • تطوع • مسابقات • مؤتمرات والمزيد...
            </p>

            <form
              className="hero-search"
              onSubmit={(event) => {
                event.preventDefault();
                document
                  .getElementById("latest")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <button type="submit" aria-label="ابحث">
                <span>⌕</span>
              </button>
              <input
                type="search"
                placeholder="ابحث عن فرصة..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </form>
          </div>
        </div>
      </section>

      <section className="category-section" id="categories">
        <div className="category-grid">
          {categories.map((category) => (
            <button
              type="button"
              key={category.id}
              className={`category-card ${
                activeCategory === category.id ? "selected" : ""
              }`}
              onClick={() =>
                setActiveCategory(
                  activeCategory === category.id ? "all" : category.id
                )
              }
            >
              <span className="category-icon">{category.icon}</span>
              <strong>{category.title}</strong>
              <small>{category.subtitle}</small>
              <span className="category-arrow">←</span>
            </button>
          ))}
        </div>
      </section>

      <section className="stats-strip">
        <div className="stat-item">
          <span className="stat-icon">👥</span>
          <div><strong>50K+</strong><small>مستخدم نشط</small></div>
        </div>
        <div className="stat-item">
          <span className="stat-icon">◎</span>
          <div><strong>100+</strong><small>دولة حول العالم</small></div>
        </div>
        <div className="stat-item">
          <span className="stat-icon">▣</span>
          <div><strong>{opportunities.length.toLocaleString("en-US")}+</strong><small>فرصة متاحة</small></div>
        </div>
        <div className="stats-message">
          معًا نبني مستقبلًا أفضل
          <span />
        </div>
      </section>

      <section className="latest-section" id="latest">
        <div className="section-heading">
          <div>
            <h2>أحدث الفرص</h2>
            <span className="heading-underline" />
          </div>
          <button
            type="button"
            className="show-all"
            onClick={() => {
              setActiveCategory("all");
              setSearch("");
            }}
          >
            عرض الكل ←
          </button>
        </div>

        {loading ? (
          <div className="empty-state">جاري تحميل الفرص...</div>
        ) : error ? (
          <div className="empty-state error-state">{error}</div>
        ) : latestOpportunities.length === 0 ? (
          <div className="empty-state">
            {search || activeCategory !== "all"
              ? "لا توجد فرص مطابقة لبحثك."
              : "لا توجد فرص منشورة حاليًا."}
          </div>
        ) : (
          <div className="opportunity-grid">
            {latestOpportunities.map((item) => {
              const category = item.category || item.type || "scholarship";
              const image = item.image || fallbackImages[category] || fallbackImages.scholarship;

              return (
                <article className="opportunity-card" key={item.id}>
                  <div className="opportunity-image">
                    <img src={image} alt={item.title || "صورة الفرصة"} />
                    <span className="opportunity-badge">
                      {getCategoryLabel(category)}
                    </span>
                  </div>

                  <div className="opportunity-content">
                    <h3>{item.title || "فرصة جديدة"}</h3>
                    <p className="opportunity-country">
                      <span>⌖</span> {item.country || "متاح للجميع"}
                    </p>
                    <p className="opportunity-deadline">
                      <span>▦</span> آخر موعد: {formatDate(item.deadline)}
                    </p>
                    <Link
                      href={`/opportunity/${item.id}`}
                      className="opportunity-button"
                    >
                      عرض التفاصيل ←
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="newsletter-section" id="blog">
        <div className="newsletter-icon">➤</div>
        <div className="newsletter-copy">
          <h2>ابقَ على اطلاع بأحدث الفرص</h2>
          <p>اشترك في نشرتنا البريدية لتصلك الفرص الجديدة أولًا بأول</p>
        </div>
        <form
          className="newsletter-form"
          onSubmit={(event) => {
            event.preventDefault();
            alert("سيتم تفعيل الاشتراك البريدي قريبًا.");
          }}
        >
          <input type="email" placeholder="أدخل بريدك الإلكتروني" required />
          <button type="submit">اشتراك</button>
        </form>
      </section>

      <footer className="site-footer" id="contact">
        <div className="footer-brand">
          <img src="/aafer-logo-reference.webp" alt="عافر AAFER" />
          <p>فرص بلا حدود</p>
        </div>

        <div className="footer-column">
          <h3>روابط سريعة</h3>
          <a href="#home">الرئيسية</a>
          <a href="#about">عن عافر</a>
          <a href="#blog">المدونة</a>
        </div>

        <div className="footer-column">
          <h3>أقسام الموقع</h3>
          <a href="#categories">المنح الدراسية</a>
          <a href="#categories">الكورسات</a>
          <a href="#categories">التطوع</a>
        </div>

        <div className="footer-column">
          <h3>تواصل معنا</h3>
          <div className="social-links">
            <a href="#contact" aria-label="Facebook">f</a>
            <a href="#contact" aria-label="X">𝕏</a>
            <a href="#contact" aria-label="LinkedIn">in</a>
            <a href="#contact" aria-label="YouTube">▶</a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 عافر AAFER. جميع الحقوق محفوظة.</span>
          <div><a href="#contact">سياسة الخصوصية</a><a href="#contact">شروط الاستخدام</a></div>
        </div>
      </footer>

      <section className="sr-only" id="about">
        عافر منصة للفرص التعليمية والتطوعية والمسابقات والمؤتمرات.
      </section>
      <section className="sr-only" id="faq">
        الأسئلة الشائعة حول منصة عافر.
      </section>
    </main>
  );
}
