import SectionIndex from "../../components/SectionIndex";
import { LEVELS } from "../../lib/sections";
import { getSectionCounts } from "../../lib/supabaseOpportunities";

export const dynamic = "force-dynamic";
export const metadata = { title: "المنح الدراسية حسب المرحلة", alternates: { canonical: "/scholarships" } };

export default async function Page() {
  const counts = await getSectionCounts().catch(() => null);
  return (
    <SectionIndex title="المنح الدراسية" intro="اختار المرحلة الدراسية. المنحة اللي بتقبل أكتر من مرحلة بتظهر في كل قسم منها."
      base="/scholarships" sections={LEVELS} counts={counts?.levels} unit="منحة" />
  );
}
