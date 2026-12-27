"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import OpportunityCard from "./OpportunityCard";

export default function SectionList({ query, badge, fallbackImage, backHref, backLabel, title }) {
  const [items, setItems] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(offset) {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ ...query, offset: String(offset), limit: "12" });
      const response = await fetch("/api/opportunities?" + params, { cache: "no-store" });
      if (!response.ok) throw new Error(response.status);
      const page = await response.json();
      setItems(previous => (offset ? [...previous, ...page.items] : page.items));
      setHasMore(page.hasMore);
    } catch {
      setError("تعذر تحميل الفرص حاليًا. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(0); }, []);

  return (
    <section className="latest-section">
      <Link href={backHref}>← {backLabel}</Link>
      <div className="section-heading">
        <div>
          <h1>{title}</h1>
          <span className="heading-underline" />
        </div>
      </div>

      <div className="opportunity-grid">
        {items.map(item => (
          <OpportunityCard key={item.id} item={item} badge={badge} fallbackImage={fallbackImage} />
        ))}
      </div>

      {loading && <div className="empty-state">جاري التحميل...</div>}
      {error && <div className="empty-state error-state">{error}</div>}
      {!loading && !error && items.length === 0 && <div className="empty-state">لا توجد فرص منشورة في هذا القسم حاليًا.</div>}

      {!loading && (hasMore || error) && (
        <div className="more-opportunities">
          <button type="button" className="load-more" onClick={() => load(items.length)}>
            {error ? "إعادة المحاولة" : "عرض المزيد"}
          </button>
        </div>
      )}
    </section>
  );
}
