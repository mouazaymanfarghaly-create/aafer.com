import SectionIndex from "../../components/SectionIndex";
import { LANGUAGES } from "../../lib/sections";
import { getSectionCounts } from "../../lib/supabaseOpportunities";

export const dynamic = "force-dynamic";
export const metadata = { title: "كورسات اللغات", alternates: { canonical: "/languages" } };

export default async function Page() {
  const counts = await getSectionCounts().catch(() => null);
  // تظهر فقط اللغات اللي ليها كورس منشور، الأكثر كورسات أولاً
  const sections = counts
    ? LANGUAGES.filter(item => counts.languages[item.id]).sort((a, b) => counts.languages[b.id] - counts.languages[a.id])
    : LANGUAGES;
  return (
    <SectionIndex title="كورسات اللغات" intro={counts ? `${sections.length} لغة، وكل لغة في قسم لوحدها.` : "كل لغة في قسم لوحدها."}
      base="/languages" sections={sections} counts={counts?.languages} unit="كورس" />
  );
}
