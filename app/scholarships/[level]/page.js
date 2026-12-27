import { notFound } from "next/navigation";
import SiteHeader from "../../../components/SiteHeader";
import SectionList from "../../../components/SectionList";
import { LEVELS } from "../../../lib/sections";

export async function generateMetadata({ params }) {
  const { level } = await params;
  const section = LEVELS.find(item => item.id === level);
  return section ? { title: section.title, alternates: { canonical: `/scholarships/${level}` } } : {};
}

export default async function Page({ params }) {
  const { level } = await params;
  const section = LEVELS.find(item => item.id === level);
  if (!section) notFound();
  return (
    <main className="aafer-home" dir="rtl">
      <SiteHeader />
      <SectionList key={level} title={section.title} query={{ category: "scholarship", level }} badge="المنح الدراسية"
        fallbackImage="/opportunity-mit.webp" backHref="/scholarships" backLabel="كل مراحل المنح" />
    </main>
  );
}
