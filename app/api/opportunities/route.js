import { getCategoryCounts, getPublishedPage } from "../../../lib/supabaseOpportunities";
import { searchWords } from "../../../lib/search";
import { LEVELS, LANGUAGES } from "../../../lib/sections";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  try {
    if (params.get("view") === "counts") {
      return Response.json(await getCategoryCounts());
    }
    const allowedCategories = ["all", "scholarship", "course", "volunteering", "competition", "initiative", "conference", "hackathon", "forum"];
    const category = params.get("category") || "all";
    const offset = Number(params.get("offset") || 0);
    const limit = Number(params.get("limit") || 12);
    if (!allowedCategories.includes(category) || !Number.isSafeInteger(offset) || offset < 0 ||
        !Number.isSafeInteger(limit) || limit < 1 || limit > 60) {
      return Response.json({ error: "Invalid page parameters" }, { status: 400 });
    }
    const level = params.get("level") || "";
    const language = params.get("language") || "";
    if ((level && !LEVELS.some(item => item.id === level)) || (language && !LANGUAGES.some(item => item.id === language))) {
      return Response.json({ error: "Invalid section" }, { status: 400 });
    }
    const words = searchWords((params.get("words") || "").slice(0, 200)).slice(0, 10);
    return Response.json(await getPublishedPage({
      category, subcategory: params.get("subcategory") || "all", words, level, language, offset, limit,
    }));
  } catch (error) {
    console.error("Opportunity data request failed", error);
    return Response.json({ error: "Unable to load opportunities" }, { status: 502 });
  }
}

