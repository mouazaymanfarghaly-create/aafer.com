"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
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
import { getPublishedPage, getCategoryCounts } from "../lib/opportunityClient";
import { decodeEntities } from "../lib/text";
import { matchesAll, searchWords } from "../lib/search";

const PAGE_SIZE = 12;
const SEARCH_BATCH_SIZE = 60;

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
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");

  const [activeCategory, setActiveCategory] = useState("all");
  const [activeSubcategory, setActiveSubcategory] = useState("all");

  const [counts, setCounts] = useState(null);

  const cursor = useRef(null);
  const requestId = useRef(0);
  const busy = useRef(false);
  const fallbackMode = useRef(false);
  const fallbackOffset = useRef(0);

  // ==========================================
  // SEARCH DEBOUNCE
  // ==========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      setTerm(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // ==========================================
  // PLATFORM STATISTICS
  // ==========================================

  useEffect(() => {
    let active = true;

    async function loadCounts() {
      try {
        const snapshot = await getDoc(
          doc(db, "stats", "overview")
        );

        if (!active || !snapshot.exists()) return;

        const data = snapshot.data();

        if (
          typeof data.total !== "number" ||
          !data.byCategory ||
          typeof data.byCategory !== "object"
        ) {
          return;
        }

        setCounts({
          total: data.total,
          byCategory: data.byCategory,
        });
      } catch (err) {
        console.error("Homepage counts error:", err);
        try {
          const data = await getCategoryCounts();
          if (active) setCounts(data);
        } catch (fallbackError) {
          console.error("Fallback counts error:", fallbackError);
        }
      }
    }

    loadCounts();

    return () => {
      active = false;
    };
  }, []);

  // ==========================================
  // FIRESTORE QUERY
  // ==========================================

  function buildQuery(after, words, batchSize) {
    const constraints = [
      where("status", "==", "published"),
    ];

    if (activeCategory !== "all") {
      constraints.push(
        where("category", "==", activeCategory)
      );
    }

    if (activeSubcategory !== "all") {
      constraints.push(
        where("subcategory", "==", activeSubcategory)
      );
    }

    // البحث يشمل جميع الفرص المنشورة
    // وليس الفرص الموجودة في أول صفحة فقط.

    if (words.length > 0) {
      constraints.push(orderBy(documentId()));
    } else {
      constraints.push(orderBy("createdAt", "desc"));
    }

    if (after) {
      constraints.push(startAfter(after));
    }

    constraints.push(limit(batchSize));

    return query(
      collection(db, "opportunities"),
      ...constraints
    );
  }

  // ==========================================
  // LOAD OPPORTUNITIES
  // ==========================================

  async function loadFallback(reset, id, words) {
    let offset = reset ? 0 : fallbackOffset.current;
    const results = [];
    let more = true;
    while (results.length < PAGE_SIZE && more) {
      const batch = await getPublishedPage({
        category: activeCategory, subcategory: activeSubcategory, words,
        offset, limit: words.length ? SEARCH_BATCH_SIZE : PAGE_SIZE,
      });
      if (id !== requestId.current) return;
      let processed = 0;
      for (const item of batch.items) {
        processed++;
        offset++;
        if (item.category !== "partnership" && (!words.length || matchesAll(item, words))) results.push(item);
        if (results.length >= PAGE_SIZE) break;
      }
      more = processed < batch.items.length || batch.hasMore;
    }
    if (id !== requestId.current) return;
    fallbackOffset.current = offset;
    setHasMore(more);
    setOpportunities(previous => reset ? results : [...previous, ...results]);
    setError("");
  }

  async function loadPage(reset) {
    if (!reset && busy.current) return;

    const id = reset
      ? ++requestId.current
      : requestId.current;

    const words = searchWords(term);
    const searching = words.length > 0;

    busy.current = true;

    if (reset) {
      fallbackMode.current = false;
      fallbackOffset.current = 0;
      cursor.current = null;

      setOpportunities([]);
      setLoading(true);
      setLoadingMore(false);
      setHasMore(false);
      setError("");
    } else {
      setLoadingMore(true);
    }

    try {
      if (fallbackMode.current) {
        await loadFallback(reset, id, words);
        return;
      }
      const results = [];

      let lastDocument = cursor.current;
      let moreAvailable = true;

      // في حالة البحث نقرأ دفعات متتالية
      // حتى نجد النتائج المطلوبة أو تنتهي البيانات.

      while (
        results.length < PAGE_SIZE &&
        moreAvailable
      ) {
        const batchSize = searching
          ? SEARCH_BATCH_SIZE
          : PAGE_SIZE;

        const snapshot = await Promise.race([
          getDocs(buildQuery(lastDocument, words, batchSize)),
          new Promise((_, reject) => setTimeout(() => reject(new Error("Opportunity request timed out")), 8000)),
        ]);

        if (id !== requestId.current) return;

        if (snapshot.empty) {
          moreAvailable = false;
          break;
        }

        let processed = 0;

        for (const document of snapshot.docs) {
          processed++;

          lastDocument = document;

          const item = {
            id: document.id,
            ...document.data(),
          };

          const matched = item.category !== "partnership" && (
            !searching || matchesAll(item, words)
          );

          if (matched) {
            results.push(item);
          }

          if (results.length >= PAGE_SIZE) {
            break;
          }
        }

        // الاحتفاظ بمكان آخر مستند تمت قراءته
        // حتى لا نفقد أي نتائج عند تحميل المزيد.

        moreAvailable =
          processed < snapshot.docs.length ||
          snapshot.docs.length === batchSize;


      }

      if (id !== requestId.current) return;

      cursor.current = lastDocument;

      setHasMore(moreAvailable);

      setOpportunities((previous) =>
        reset
          ? results
          : [...previous, ...results]
      );

      setError("");
    } catch (err) {
      console.error(
        "Homepage opportunities error:",
        err
      );

      if (id === requestId.current && !fallbackMode.current) {
        fallbackMode.current = true;
        try {
          await loadFallback(true, id, words);
          return;
        } catch (fallbackError) {
          console.error("Fallback opportunities error:", fallbackError);
        }
      }
      if (id === requestId.current) {
        setError("تعذر تحميل الفرص حاليًا. حاول تحديث الصفحة.");
      }
    } finally {
      if (id === requestId.current) {
        busy.current = false;
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }

  // ==========================================
  // RELOAD WHEN FILTERS CHANGE
  // ==========================================

  useEffect(() => {
    loadPage(true);

    return () => {
      requestId.current++;
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory, activeSubcategory, term]);

  const isFiltered =
    term !== "" ||
    activeCategory !== "all" ||
    activeSubcategory !== "all";

  const latestOpportunities = opportunities;

  function scrollToLatest() {
    document
      .getElementById("latest")
      ?.scrollIntoView({
        behavior: "smooth",
      });
  }

  function resetFilters() {
    setActiveCategory("all");
    setActiveSubcategory("all");
    setSearch("");
    setTerm("");
  }

  return (
    <main className="aafer-home" dir="rtl">
      <SiteHeader />

      {/* HERO */}

      <section className="x-hero" id="home">
        <img
          className="x-hero-art"
          src="/aafer-hero-books-globe.webp"
          alt=""
        />

        <div className="x-hero-copy">
          <p className="x-kicker">
            منصة الفرص العالمية
          </p>

          <h1>
            <img
              src="/aafer-logo-clear.png"
              alt="عافر AAFER"
            />
          </h1>

          <h2>فرصتك إلى العالم</h2>

          <form
            className="x-search"
            onSubmit={(event) => {
              event.preventDefault();
              setTerm(search.trim());
              scrollToLatest();
            }}
          >
            <button
              type="submit"
              aria-label="ابحث"
            >
              <Search size={22} />
            </button>

            <input
              type="search"
              placeholder="ابحث عن منحة أو كورس أو دولة..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </form>
        </div>
      </section>

      {/* FOUNDER */}

      <section className="founder-section">
        <div className="founder-content">
          <span className="founder-kicker">
            مؤسس منصة عافر
          </span>

          <h2>
            Mouaz Ayman Abdrabbo Farghaly
          </h2>

          <p>
            تأسست عافر لتكون مساحة تجمع الفرص التعليمية
            والتطوعية والتنافسية، وتساعد الشباب على اكتشاف
            إمكاناتهم والوصول إلى فرص حقيقية تفتح لهم
            آفاقًا جديدة.
          </p>

          <div className="founder-signature">
            <span>AAFER</span>
            <small>فرص بلا حدود</small>
          </div>
        </div>

        <div className="founder-symbol">
          <img
            src="/aafer-logo.png"
            alt="شعار عافر AAFER"
          />
        </div>
      </section>

      {/* CATEGORIES */}

      <section className="x-categories" id="categories">
        <div className="x-total">
          <div>
            <small>إجمالي الفرص</small>

            <strong>
              {counts
                ? counts.total.toLocaleString("en-US")
                : "—"}
            </strong>
          </div>
        </div>

        <div className="x-grid">
          {categories.map(({ id, title, Icon }) => (
            <button
              type="button"
              key={id}
              className={`x-card ${
                activeCategory === id ? "selected" : ""
              }`}
              aria-pressed={activeCategory === id}
              onClick={() => {
                setActiveCategory(
                  activeCategory === id ? "all" : id
                );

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
                  {counts
                    ? (
                        counts.byCategory[id] ?? 0
                      ).toLocaleString("en-US")
                    : "—"}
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
              {term
                ? "نتائج البحث"
                : activeCategory === "all" &&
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

        {/* SEARCH INFORMATION */}

        {term && (
          <div
            style={{
              marginBottom: 20,
              lineHeight: 1.8,
            }}
          >
            <strong>
              نتائج البحث عن: {term}
            </strong>
          </div>
        )}

        {/* SUBCATEGORIES */}

        <div className="subcategory-area">
          <div className="subcategory-heading">
            <div>
              <h3>
                تصفح حسب التخصص والاهتمام
              </h3>

              <p>
                تصنيفات إضافية تساعدك في الوصول
                إلى الفرصة المناسبة.
              </p>
            </div>

            {activeSubcategory !== "all" && (
              <button
                type="button"
                className="clear-filters"
                onClick={() =>
                  setActiveSubcategory("all")
                }
              >
                إلغاء التصفية
              </button>
            )}
          </div>

          <div className="subcategory-list">
            <button
              type="button"
              className={`subcategory-chip ${
                activeSubcategory === "all"
                  ? "selected"
                  : ""
              }`}
              onClick={() =>
                setActiveSubcategory("all")
              }
            >
              جميع التصنيفات
            </button>

            {subcategories.map((subcategory) => (
              <button
                type="button"
                key={subcategory}
                className={`subcategory-chip ${
                  activeSubcategory === subcategory
                    ? "selected"
                    : ""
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
              </button>
            ))}
          </div>
        </div>

        {/* OPPORTUNITIES RESULTS */}

        {loading ? (
          <div className="empty-state">
            {term
              ? "جاري البحث في الفرص..."
              : "جاري تحميل الفرص..."}
          </div>
        ) : error ? (
          <div className="empty-state error-state">
            {error}
          </div>
        ) : latestOpportunities.length === 0 ? (
          <div className="empty-state">
            {isFiltered
              ? "لا توجد فرص مطابقة لاختياراتك."
              : "لا توجد فرص منشورة حاليًا."}
          </div>
        ) : (
          <>
            <div className="opportunity-grid">
              {latestOpportunities.map((item) => {
                const category =
                  item.category ||
                  item.type ||
                  "scholarship";

                const image =
                  item.imageUrl ||
                  item.image ||
                  fallbackImages[category] ||
                  fallbackImages.scholarship;

                return (
                  <article
                    className="opportunity-card"
                    key={item.id}
                  >
                    <div className="opportunity-image">
                      <img
                        src={image}
                        alt={
                          decodeEntities(item.title) ||
                          "صورة الفرصة"
                        }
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

                      <h3>
                        {decodeEntities(item.title) ||
                          "فرصة جديدة"}
                      </h3>

                      <p className="opportunity-country">
                        <span>⌖</span>{" "}
                        {item.country || "متاح للجميع"}
                      </p>

                      <p className="opportunity-deadline">
                        <span>▦</span>{" "}
                        آخر موعد: {formatDate(item.deadline)}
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

            {hasMore && (
              <div className="more-opportunities">
                <button
                  type="button"
                  className="load-more"
                  disabled={loadingMore}
                  onClick={() => loadPage(false)}
                >
                  {loadingMore
                    ? "جاري التحميل..."
                    : "عرض المزيد"}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* FOOTER */}

      <footer className="site-footer">
        <div className="footer-brand">
          <img
            src="/aafer-logo-light.png"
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

          <Link href="/partnerships">
            طلب شراكة
          </Link>

          <Link href="/contact">
            تواصل معنا
          </Link>
        </div>

        <div className="footer-bottom">
          <span>
            © 2026 عافر AAFER. جميع الحقوق محفوظة.
          </span>

          <div>
            <Link href="/about">
              عن المنصة
            </Link>

            <Link href="/contact">
              سياسة الخصوصية والاستفسارات
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
