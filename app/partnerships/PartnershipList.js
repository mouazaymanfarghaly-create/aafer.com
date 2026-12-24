"use client";

import { useEffect, useState } from "react";
import { listPartnerships } from "../../lib/partnerships";
import styles from "./partnerships.module.css";

function webUrl(value) {
  return typeof value === "string" && /^https?:\/\//i.test(value) ? value : "";
}

export default function PartnershipList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  async function load() {
    setLoading(true);
    setError(false);
    try {
      setItems(await listPartnerships(true));
    } catch (err) {
      console.error("Public partnerships:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  if (loading) return <p role="status">جاري تحميل التعاونات...</p>;
  if (error) return (
    <div>
      <p role="alert">تعذر تحميل التعاونات حاليًا.</p>
      <button type="button" className="x-cta" onClick={load}>حاول مرة أخرى</button>
    </div>
  );
  if (!items.length) return <p>لا توجد تعاونات منشورة حاليًا.</p>;

  return (
    <div className={styles.grid}>
      {items.map(item => (
        <article className={styles.card} key={item.id}>
          {webUrl(item.imageUrl) && <img className={styles.image} src={item.imageUrl} alt="" />}
          <div className={styles.content}>
            {item.organization && <span className={styles.organization}>{item.organization}</span>}
            <h2>{item.title}</h2>
            <p>{item.description}</p>
            {webUrl(item.officialUrl) && (
              <a href={item.officialUrl} target="_blank" rel="noopener noreferrer">زيارة رابط التعاون ←</a>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

