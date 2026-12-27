import { notFound } from "next/navigation";
import SiteHeader from "../../../components/SiteHeader";
import SectionList from "../../../components/SectionList";
import { LANGUAGES } from "../../../lib/sections";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const section = LANGUAGES.find(item => item.id === lang);
  return section ? { title: `كورسات ${section.title}`, alternates: { canonical: `/languages/${lang}` } } : {};
}

export default async function Page({ params }) {
  const { lang } = await params;
  const section = LANGUAGES.find(item => item.id === lang);
  if (!section) notFound();
  return (
    <main className="aafer-home" dir="rtl">
      <SiteHeader />
      <SectionList key={lang} title={`كورسات ${section.title}`} query={{ category: "course", language: lang }} badge="الكورسات"
        fallbackImage="/opportunity-google-course.webp" backHref="/languages" backLabel="كل اللغات" />
    </main>
  );
}
