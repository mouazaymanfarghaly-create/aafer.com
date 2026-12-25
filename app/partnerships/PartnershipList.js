import { getPublishedPage } from "../../lib/supabaseOpportunities";
import styles from "./partnerships.module.css";

function webUrl(value) {
  return typeof value === "string" && /^https?:\/\//i.test(value) ? value : "";
}

export default async function PartnershipList() {
  let items = [];
  try {
    for (let offset = 0; ; offset += 100) {
      const page = await getPublishedPage({ category: "partnership", offset, limit: 100 });
      items.push(...page.items);
      if (!page.hasMore) break;
    }
  } catch (error) {
    console.error("Partnerships unavailable:", error);
    return <p role="alert">تعذر تحميل التعاونات حاليًا.</p>;
  }
  if (!items.length) return <p>لا توجد تعاونات منشورة حاليًا.</p>;
  return (
    <div className={styles.grid}>
      {items.map(item => (
        <article className={styles.card} key={item.id}>
          {webUrl(item.imageUrl) && <img className={styles.image} src={item.imageUrl} alt="" />}
          <div className={styles.content}>
            {item.subcategory && <span className={styles.organization}>{item.subcategory}</span>}
            <h2>{item.title}</h2>
            <p>{item.description}</p>
            {webUrl(item.officialUrl) && <a href={item.officialUrl} target="_blank" rel="noopener noreferrer">زيارة رابط التعاون ←</a>}
          </div>
        </article>
      ))}
    </div>
  );
}

