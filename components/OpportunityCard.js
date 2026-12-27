import Link from "next/link";
import { decodeEntities } from "../lib/text";

export default function OpportunityCard({ item, badge, fallbackImage }) {
  return (
    <article className="opportunity-card">
      <div className="opportunity-image">
        <img src={item.imageUrl || fallbackImage} alt={decodeEntities(item.title) || "صورة الفرصة"} />
        <span className="opportunity-badge">{badge}</span>
      </div>

      <div className="opportunity-content">
        {item.subcategory && <span className="opportunity-subcategory">{item.subcategory}</span>}
        <h3>{decodeEntities(item.title) || "فرصة جديدة"}</h3>
        <p className="opportunity-country"><span>⌖</span> {item.country || "متاح للجميع"}</p>
        <p className="opportunity-deadline"><span>▦</span> آخر موعد: {item.deadline || "غير محدد"}</p>
        <Link href={`/opportunity/${item.id}`} className="opportunity-button">عرض التفاصيل ←</Link>
      </div>
    </article>
  );
}
