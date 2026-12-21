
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
  { id: "hackathon", title: "الهاكاثونات", subtitle: "ابتكر واصنع الحلول", icon: "🚀" },
  { id: "initiative", title: "المبادرات", subtitle: "أطلق أفكارك", icon: "💡" },
  { id: "conference", title: "المؤتمرات", subtitle: "شارك وتعلّم", icon: "👥" },
  { id: "forum", title: "المنتديات", subtitle: "تواصل وتبادل الخبرات", icon: "🌐" },
];

const subcategories = [
  "برمجة",
  "تصميم",
  "لغات",
  "علوم الحاسب",
  "هندسة",
  "علوم ورياضيات",
  "ذكاء اصطناعي وبيانات",
  "أعمال واقتصاد",
  "أمن وشبكات",
  "صحة",
  "مهارات وتطوير ذاتي",
  "علوم إنسانية واجتماعية",
  "علوم إسلامية",
  "شهادة مجانية",
  "بدون شهادة",
  "الشهادة المدفوعة",
  "مجاني بشروط",
  "تحقق من الشهادة",
  "عربي",
  "إنجليزي",
  "تسويق",
];

const fallbackImages = {
  scholarship: "/opportunity-mit.webp",
  course: "/opportunity-google-course.webp",
  volunteering: "/opportunity-volunteering.webp",
  competition: "/opportunity-volunteering.webp",
  hackathon: "/opportunity-volunteering.webp",
  initiative: "/opportunity-volunteering.webp",
  conference: "/opportunity-volunteering.webp",
  forum: "/opportunity-volunteering.webp",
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
  const [activeSubcategory, setActiveSubcategory] = useState("all");
  const [menuOpen, setMenuOpen] = useState(false);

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
      const subcategory = item.subcategory || "";

      const matchesCategory =
        activeCategory === "all" || category === activeCategory;

      const matchesSubcategory =
        activeSubcategory === "all" ||
        subcategory === activeSubcategory;

      const searchableText = [
        item.title,
        item.description,
        item.country,
        item.funding,
        item.category,
        item.subcategory,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesCategory &&
        matchesSubcategory &&
        (!term || searchableText.includes(term))
      );
    });
  }, [opportunities, search, activeCategory, activeSubcategory]);

  const latestOpportunities = filteredOpportunities.slice(0, 3);

  const countriesCount = new Set(
    opportunities
      .map((item) => item.country?.trim())
      .filter(Boolean)
  ).size;

  function resetFilters() {
    setActiveCategory("all");
    setActiveSubcategory("all");
    setSearch("");
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <main className="aafer-home" dir="rtl">

      {/* HEADER */}
      <header className="site-header">
        <div className="header-inner">

          <Link
            href="/"
            className="brand"
            aria-label="عافر - الرئيسية"
            onClick={closeMenu}
          >
            <img src="/aafer-logo-reference.webp" alt="عافر AAFER" />
          </Link>

          <button
            className="mobile-menu-button"
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="فتح القائمة"
            aria-expanded={menuOpen}
          >
            {menuOpen ? "✕" : "☰"}
          </button>

          <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`}>
            <Link className="active" href="/" onClick={closeMenu}>
              الرئيسية
            </Link>

            <a href="#categories" onClick={closeMenu}>
              الفرص
            </a>

            <Link href="/contact" onClick={closeMenu}>
              تواصل معنا
            </Link>

            <Link href="/partnerships" onClick={closeMenu}>
              الشراكات والتعاونات
            </Link>

            <Link href="/about" onClick={closeMenu}>
              عن الموقع
            </Link>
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
          </div>

        </div>
      </header>

      {/* HERO */}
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

      {/* MAIN CATEGORIES */}
      <section className="category-section" id="categories">
        <div className="section-heading">
          <div>
            <h2>اكتشف الفرص</h2>
            <span className="heading-underline" />
            <p>اختر المجال الذي تبحث فيه عن فرصتك القادمة.</p>
          </div>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <button
              type="button"
              key={category.id}
              className={`category-card ${
                activeCategory === category.id ? "selected" : ""
              }`}
              onClick={() => {
                setActiveCategory(
                  activeCategory === category.id ? "all" : category.id
                );
                setActiveSubcategory("all");
              }}
            >
              <span className="category-icon">{category.icon}</span>

              <strong>{category.title}</strong>

              <small>{category.subtitle}</small>

              <span className="category-arrow">←</span>
            </button>
          ))}
        </div>

        <div className="subcategory-area">
          <div className="subcategory-heading">
            <div>
              <h3>تصفح حسب التخصص والاهتمام</h3>
              <p>
                تصنيفات إضافية تساعدك في الوصول إلى الفرصة المناسبة.
              </p>
            </div>

            {activeSubcategory !== "all" && (
              <button
                type="button"
                className="clear-filters"
                onClick={() => setActiveSubcategory("all")}
              >
                إلغاء التصفية
              </button>
            )}
          </div>

          <div className="subcategory-list">
            <button
              type="button"
              className={`subcategory-chip ${
                activeSubcategory === "all" ? "selected" : ""
              }`}
              onClick={() => setActiveSubcategory("all")}
            >
              جميع التصنيفات
            </button>

            {subcategories.map((subcategory) => {
              const count = opportunities.filter(
                (item) => item.subcategory === subcategory
              ).length;

              return (
                <button
                  type="button"
                  key={subcategory}
                  className={`subcategory-chip ${
                    activeSubcategory === subcategory ? "selected" : ""
                  }`}
                  onClick={() =>
                    setActiveSubcategory(
                      activeSubcategory === subcategory
                        ? "all"
                        : subcategory
                    )
                  }
                >
                  {subcategory}
                  <span>{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* REAL STATISTICS */}
      <section className="stats-strip">
        <div className="stat-item">
          <span className="stat-icon">▣</span>

          <div>
            <strong>
              {opportunities.length.toLocaleString("en-US")}
            </strong>
            <small>إجمالي الفرص المنشورة</small>
          </div>
        </div>

        <div className="stat-item">
          <span className="stat-icon">🌍</span>

          <div>
            <strong>{countriesCount.toLocaleString("en-US")}</strong>
            <small>دولة ونطاق متاح</small>
          </div>
        </div>

        <div className="stat-item">
          <span className="stat-icon">✦</span>

          <div>
            <strong>{categories.length}</strong>
            <small>أقسام رئيسية</small>
          </div>
        </div>

        <div className="stats-message">
          معًا نبني مستقبلًا أفضل
          <span />
        </div>
      </section>

      {/* LATEST OPPORTUNITIES */}
      <section className="latest-section" id="latest">
        <div className="section-heading">
          <div>
            <h2>
              {activeCategory === "all" &&
              activeSubcategory === "all"
                ? "أحدث الفرص"
                : "الفرص المتاحة"}
            </h2>

            <span className="heading-underline" />
          </div>

          <button
            type="button"
            className="show-all"
            onClick={resetFilters}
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
            {search ||
            activeCategory !== "all" ||
            activeSubcategory !== "all"
              ? "لا توجد فرص مطابقة لاختياراتك."
              : "لا توجد فرص منشورة حاليًا."}
          </div>
        ) : (
          <>
            <div className="opportunity-grid">
              {latestOpportunities.map((item) => {
                const category =
                  item.category || item.type || "scholarship";

                const image =
                  item.imageUrl ||
                  item.image ||
                  fallbackImages[category] ||
                  fallbackImages.scholarship;

                return (
                  <article className="opportunity-card" key={item.id}>
                    <div className="opportunity-image">
                      <img
                        src={image}
                        alt={item.title || "صورة الفرصة"}
                      />

                      <span className="opportunity-badge">
                        {getCategoryLabel(category)}
                      </span>
                    </div>

                    <div className="opportunity-content">
                      {item.subcategory && (
                        <span className="opportunity-subcategory">
                          {item.subcategory}
                        </span>
                      )}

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

            {filteredOpportunities.length > 3 && (
              <div className="more-opportunities">
                <span>
                  توجد {filteredOpportunities.length - 3} فرص أخرى ضمن نتائج التصفية.
                </span>

                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("categories")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  تغيير التصفية
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* FOUNDER */}
      <section className="founder-section">
        <div className="founder-content">
          <span className="founder-kicker">مؤسس منصة عافر</span>

          <h2>Mouaz Ayman Abdrabbo Farghaly</h2>

          <p>
            تأسست عافر لتكون مساحة تجمع الفرص التعليمية والتطوعية
            والتنافسية، وتساعد الشباب على اكتشاف إمكاناتهم والوصول
            إلى فرص حقيقية تفتح لهم آفاقًا جديدة.
          </p>

          <div className="founder-signature">
            <span>AAFЕR</span>
            <small>فرص بلا حدود</small>
          </div>
        </div>

        <div className="founder-symbol">
          <span>✦</span>
          <strong>AAFЕR</strong>
          <small>OPPORTUNITIES WITHOUT LIMITS</small>
        </div>
      </section>

      {/* ABOUT */}
      <section className="about-preview" id="about">
        <div>
          <span className="eyebrow">ABOUT AAFER</span>

          <h2>كل فرصة قد تكون بداية حكاية جديدة.</h2>

          <p>
            عافر منصة تهدف إلى تسهيل الوصول إلى الفرص التعليمية
            والمهنية والتطوعية، من خلال جمعها وتصنيفها في مكان واحد
            لتكون أقرب إلى كل من يبحث عن التطور والتعلم والإنجاز.
          </p>

          <Link href="/about" className="about-button">
            اكتشف عافر ←
          </Link>
        </div>

        <div className="about-preview-symbol">AAF<span>ER</span></div>
      </section>

      {/* NEWSLETTER */}
      <section className="newsletter-section" id="blog">
        <div className="newsletter-icon">➤</div>

        <div className="newsletter-copy">
          <h2>ابقَ على اطلاع بأحدث الفرص</h2>

          <p>
            تابع عافر باستمرار حتى لا تفوتك الفرص الجديدة.
          </p>
        </div>

        <div className="newsletter-form">
          <Link href="/contact">
            تواصل معنا
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-brand">
          <img
            src="/aafer-logo-reference.webp"
            alt="عافر AAFER"
          />

          <p>فرص بلا حدود</p>
        </div>

        <div className="footer-column">
          <h3>روابط سريعة</h3>

          <Link href="/">الرئيسية</Link>
          <Link href="/about">عن الموقع</Link>
          <Link href="/contact">تواصل معنا</Link>
        </div>

        <div className="footer-column">
          <h3>أقسام الموقع</h3>

          <a href="#categories">المنح الدراسية</a>
          <a href="#categories">الكورسات</a>
          <a href="#categories">التطوع</a>
          <a href="#categories">المسابقات</a>
        </div>

        <div className="footer-column">
          <h3>الشراكات والتعاون</h3>

          <Link href="/partnerships">طلب شراكة</Link>
          <Link href="/contact">تواصل معنا</Link>
        </div>

        <div className="footer-bottom">
          <span>
            © 2026 عافر AAFER. جميع الحقوق محفوظة.
          </span>

          <div>
            <Link href="/about">عن المنصة</Link>
            <Link href="/contact">سياسة الخصوصية والاستفسارات</Link>
          </div>
        </div>
      </footer>

    </main>
  );
}
