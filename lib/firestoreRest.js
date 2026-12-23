import { SITE_URL } from "../lib/site";
import { listPublishedIds } from "../lib/firestoreRest";

export const revalidate = 259200;

export default async function sitemap() {
  const pages = [
    "",
    "/about",
    "/contact",
    "/partnerships"
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));

  const ids = await listPublishedIds();

  return [
    ...pages,
    ...ids.map((id) => ({
      url: `${SITE_URL}/opportunity/${id}`,
    })),
  ];
}
