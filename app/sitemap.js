import { SITE_URL } from "../lib/site";
import { LEVELS, LANGUAGES } from "../lib/sections";
import { listPublishedIds } from "../lib/supabaseOpportunities";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function sitemap() {
  const pages = ["", "/about", "/founder", "/contact", "/partnerships", "/scholarships", "/languages",
    ...LEVELS.map(item => `/scholarships/${item.id}`), ...LANGUAGES.map(item => `/languages/${item.id}`)].map(
    (path) => ({
      url: `${SITE_URL}${path}`,
    })
  );

  try {
    const ids = await listPublishedIds();

    return [
      ...pages,
      ...ids.map((id) => ({
        url: `${SITE_URL}/opportunity/${id}`,
      })),
    ];
  } catch (error) {
    console.error("Sitemap error:", error);
    return pages;
  }
}
