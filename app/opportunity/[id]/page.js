import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "../../../components/SiteHeader";
import { getOpportunity } from "../../../lib/supabaseOpportunities";
import { decodeEntities } from "../../../lib/text";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function summary(text) {
  const clean = decodeEntities(text)
    .replace(/^[-•\s]+/gm, "")
    .replace(/\s+/g, " ")
    .trim();

  return clean.length > 155 ? clean.slice(0, 152) + "..." : clean;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const item = await getOpportunity(id);

  if (!item) return { title: "الفرصة غير متاحة", robots: { index: false } };

  const image = item.imageUrl || item.image;

  return {
    title: decodeEntities(item.title),
    description: summary(item.description),
    alternates: { canonical: `/opportunity/${id}` },
    openGraph: {
      type: "article",
      title: decodeEntities(item.title),
      description: summary(item.description),
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function Detail({ params }) {
  const { id } = await params;
  const x = await getOpportunity(id);

  if (!x) notFound();

  const image = x.imageUrl || x.image;
  const link = x.officialUrl || x.link || "";

  return (
    <main className="section">
      <SiteHeader />

      <Link href="/">← الرئيسية</Link>

      <article className="detail">
        {image && <img src={image} alt={decodeEntities(x.title)} />}

        <h1>{decodeEntities(x.title)}</h1>
        <p style={{ whiteSpace: "pre-line" }}>{decodeEntities(x.description)}</p>
        {x.country && <p>الدولة: {x.country}</p>}
        {x.deadline && <p>آخر موعد: {x.deadline}</p>}
        {x.funding && <p>التمويل: {x.funding}</p>}

        {/^https?:\/\//i.test(link) && (
          <a
            className="action"
            href={link}
            target="_blank"
            rel="noopener noreferrer"
          >
            التقديم الرسمي
          </a>
        )}
      </article>
    </main>
  );
}
