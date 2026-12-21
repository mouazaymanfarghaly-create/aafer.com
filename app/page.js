
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import {
  CodeXml,
  GraduationCap,
  Handshake,
  Laptop,
  Lightbulb,
  MessagesSquare,
  Search,
  Trophy,
  Users,
} from "lucide-react";
import SiteHeader from "../components/SiteHeader";
import { db } from "../lib/firebase";

const categories = [
  { id: "scholarship", title: "المنح الدراسية", Icon: GraduationCap },
  { id: "course", title: "الكورسات", Icon: Laptop },
  { id: "volunteering", title: "التطوع", Icon: Handshake },
  { id: "competition", title: "المسابقات", Icon: Trophy },
  { id: "initiative", title: "المبادرات", Icon: Lightbulb },
  { id: "conference", title: "المؤتمرات", Icon: Users },
  { id: "hackathon", title: "الهاكاثونات", Icon: CodeXml },
  { id: "forum", title: "المنتديات", Icon: MessagesSquare },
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
  const [showAll, setShowAll] = useState(false);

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

  const isFiltered =
    search.trim() !== "" ||
    activeCategory !== "all" ||
    activeSubcategory !== "all";

  const latestOpportunities =
    showAll || isFiltered
      ? filteredOpportunities
      : filteredOpportunities.slice(0, 3);

  function scrollToLatest() {
    document
      .getElementById("latest")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  function resetFilters() {
    setActiveCategory("all");
    setActiveSubcategory("all");
    setSearch("");
    setShowAll(true);
  }


  return (
    <main className="aafer-home" dir="rtl">

      <SiteHeader />

      {/* HERO */}
      <section className="x-hero" id="home">
        <img className="x-hero-art" src="/aafer-hero-books-globe.webp" alt="" />

        <div className="x-hero-copy">
          <p className="x-kicker">منصة الفرص العالمية</p>

          <h1>
            <img src="/aafer-logo-clear.png" alt="عافر AAFER" />
          </h1>

          <h2>فرصتك إلى العالم</h2>

          <form
            className="x-search"
            onSubmit={(event) => {
              event.preventDefault();
              scrollToLatest();
            }}
          >
            <button type="submit" aria-label="ابحث">
              <Search size={22} />
            </button>
            <input
              type="search"
              placeholder="ابحث عن منحة أو كورس أو فرصة..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </form>
        </div>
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
            <span>AAFER</span>
            <small>فرص بلا حدود</small>
          </div>
        </div>

        <div className="founder-symbol">
          <img src="/aafer-logo.png" alt="شعار عافر AAFER" />
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="x-categories" id="categories">
        <div className="x-total">
          <div>
            <small>إجمالي الفرص</small>
            <strong>{loading || error ? "—" : opportunities.length.toLocaleString("en-US")}</strong>
          </div>
        </div>

        <div className="x-grid">
          {categories.map(({ id, title, Icon }) => (
            <button
              type="button"
              key={id}
              className={`x-card ${activeCategory === id ? "selected" : ""}`}
              aria-pressed={activeCategory === id}
              onClick={() => {
                setActiveCategory(activeCategory === id ? "all" : id);
                setActiveSubcategory("all");
                scrollToLatest();
              }}
            >
              <span className="x-card-icon">
                <Icon size={28} />
              </span>
              <span className="x-card-text">
                <strong>{title}</strong>
                <small>
                  {loading || error
                    ? "—"
                    : opportunities
                        .filter((item) => (item.category || item.type) === id)
                        .length.toLocaleString("en-US")}
                </small>
              </span>
            </button>
          ))}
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
          </>
        )}
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-brand">
          <img src="/aafer-logo-light.png" alt="عافر AAFER" />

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
