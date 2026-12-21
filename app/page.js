"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../lib/firebase";

const categories = [
  { id: "all", name: "كل الفرص" },
  { id: "scholarship", name: "المنح الدراسية" },
  { id: "course", name: "الكورسات" },
  { id: "volunteering", name: "التطوع" },
  { id: "competition", name: "المسابقات" },
  { id: "hackathon", name: "الهاكاثونات" },
  { id: "initiative", name: "المبادرات" },
  { id: "conference", name: "المؤتمرات" },
  { id: "forum", name: "المنتديات" },
];

export default function Home() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadOpportunities() {
      try {
        const q = query(
          collection(db, "opportunities"),
          where("status", "==", "published")
        );

        const snapshot = await getDocs(q);

        setOpportunities(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }))
        );
      } catch (err) {
        console.error("Failed to load opportunities:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    loadOpportunities();
  }, []);

  const filteredOpportunities = useMemo(() => {
    const term = search.trim().toLowerCase();

    return opportunities.filter((item) => {
      const matchesCategory =
        category === "all" || item.category === category;

      const searchableText = [
        item.title,
        item.description,
        item.country,
        item.funding,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesCategory && searchableText.includes(term);
    });
  }, [opportunities, category, search]);

  return (
    <main className="home-page">
      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand">
            <span className="brand-symbol">A</span>
            <span className="brand-name">AAFER</span>
          </Link>

          <nav className="main-nav">
            <a href="#opportunities">الفرص</a>
            <a href="#about">عن عافر</a>
            <Link href="/admin">الإدارة</Link>
          </nav>

          <a href="#opportunities" className="header-button">
            استكشف الآن
          </a>
        </div>
      </header>

      <section className="hero-section">
        <div className="container hero-inner">
          <div className="hero-text">
            <span className="hero-label">
              A WORLD OF OPPORTUNITIES
            </span>

            <h1>
              مستقبلك يبدأ
              <br />
              <span>بفرصة تستحقها.</span>
            </h1>

            <p>
              اكتشف المنح الدراسية، والكورسات، وفرص التطوع،
              والمسابقات والفعاليات المحلية والدولية.
              كل الفرص التي تبحث عنها في مكان واحد.
            </p>

            <a href="#opportunities" className="primary-button">
              اكتشف الفرص
              <span>←</span>
            </a>

            <div className="hero-caption">
              <span className="caption-dot"></span>
              ابحث، اكتشف، وابدأ رحلتك.
            </div>
          </div>

          <div className="hero-decoration">
            <div className="decoration-circle">
              <span>A</span>
              <small>YOUR NEXT STEP</small>
            </div>
            <div className="decoration-card">
              <span>✦</span>
              <p>فرصتك القادمة قد تغير مستقبلك.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="opportunities-section" id="opportunities">
        <div className="container">
          <div className="section-top">
            <div>
              <span className="section-label">DISCOVER</span>
              <h2>استكشف الفرص</h2>
              <p>اختر المجال الذي يناسب طموحك.</p>
            </div>

            <div className="total-count">
              <strong>{opportunities.length}</strong>
              <span>فرصة منشورة</span>
            </div>
          </div>

          <div className="search-container">
            <span className="search-icon">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث باسم الفرصة أو الدولة أو المجال..."
              aria-label="البحث عن فرصة"
            />
          </div>

          <div className="category-list">
            {categories.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id)}
                className={
                  category === item.id
                    ? "category-button selected"
                    : "category-button"
                }
              >
                {item.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="status-message">
              <span className="loader"></span>
              جاري تحميل الفرص...
            </div>
          ) : error ? (
            <div className="status-message">
              تعذر تحميل الفرص حاليًا. حاول تحديث الصفحة.
            </div>
          ) : filteredOpportunities.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">✦</span>
              <h3>لا توجد فرص مطابقة</h3>
              <p>
                لم نعثر على فرص تناسب بحثك حاليًا.
                جرّب تغيير كلمات البحث أو التصنيف.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                }}
              >
                عرض كل الفرص
              </button>
            </div>
          ) : (
            <div className="opportunity-grid">
              {filteredOpportunities.map((item) => (
                <article className="opportunity-card" key={item.id}>
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title || "صورة الفرصة"}
                      className="opportunity-image"
                    />
                  ) : (
                    <div className="opportunity-placeholder">
                      <span>AAFER</span>
                      <small>OPPORTUNITY</small>
                    </div>
                  )}

                  <div className="opportunity-content">
                    <span className="opportunity-category">
                      {categories.find(
                        (c) => c.id === item.category
                      )?.name || "فرصة"}
                    </span>

                    <h3>{item.title || "فرصة جديدة"}</h3>

                    <p className="opportunity-description">
                      {item.description || "اكتشف تفاصيل هذه الفرصة."}
                    </p>

                    <div className="opportunity-info">
                      {item.country && (
                        <span>📍 {item.country}</span>
                      )}
                      {item.deadline && (
                        <span>آخر موعد: {item.deadline}</span>
                      )}
                    </div>

                    <Link
                      href={`/opportunity/${item.id}`}
                      className="details-link"
                    >
                      عرض التفاصيل
                      <span>←</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="container about-inner">
          <div>
            <span className="section-label">ABOUT AAFER</span>
            <h2>
              الفرص موجودة،
              <br />
              <span>ابدأ البحث عنها.</span>
            </h2>
          </div>

          <p>
            عافر منصة تهدف إلى مساعدة الشباب على الوصول إلى
            الفرص التعليمية والمهنية والتطوعية، واكتشاف
            المسارات التي تساعدهم على تطوير مهاراتهم
            وتحقيق طموحاتهم.
          </p>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-inner">
          <Link href="/" className="brand">
            <span className="brand-symbol">A</span>
            <span className="brand-name">AAFER</span>
          </Link>

          <p>
            © {new Date().getFullYear()} AAFER — جميع الحقوق محفوظة.
          </p>

          <a href="#top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            العودة للأعلى ↑
          </a>
        </div>
      </footer>
    </main>
  );
}
