import { searchWords } from "./search";

const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const fields = "id,legacy_id,title,category,subcategory,description,country,deadline,funding,official_url,image_url,status,created_at,updated_at";
const categories = ["scholarship", "course", "volunteering", "competition", "initiative", "conference", "hackathon", "forum"];

function endpoint(params) {
  if (!baseUrl || !publicKey) throw new Error("Supabase public configuration is missing");
  return baseUrl.replace(/\/$/, "") + "/rest/v1/opportunities?" + params.toString();
}

async function request(params, options = {}) {
  const response = await fetch(endpoint(params), {
    ...options,
    headers: { apikey: publicKey, ...options.headers },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Supabase opportunities request failed (" + response.status + ")");
  return response;
}

function toItem(row) {
  return {
    id: row.legacy_id || row.id,
    title: row.title, category: row.category, subcategory: row.subcategory,
    description: row.description, country: row.country, deadline: row.deadline,
    funding: row.funding, officialUrl: row.official_url, imageUrl: row.image_url,
    status: row.status, createdAt: row.created_at, updatedAt: row.updated_at,
  };
}

export async function getPublishedPage({ category = "all", subcategory = "all", words = [], level = "", language = "", offset = 0, limit = 12 } = {}) {
  const params = new URLSearchParams({
    select: fields, status: "eq.published", order: "created_at.desc.nullslast,id.desc",
    offset: String(offset), limit: String(limit + 1),
  });
  if (category !== "all") params.set("category", "eq." + category);
  if (subcategory !== "all") params.set("subcategory", "eq." + subcategory);
  if (level) params.set("study_levels", "cs.{" + level + "}");
  if (language) params.set("course_language", "eq." + language);
  for (const word of words.flatMap(searchWords)) {
    params.append("or", "(title.ilike.*" + word + "*,subcategory.ilike.*" + word + "*,country.ilike.*" + word + "*,search_terms.ilike.*" + word + "*)");
  }
  const rows = await (await request(params)).json();
  return { items: rows.slice(0, limit).map(toItem), hasMore: rows.length > limit };
}

export async function getCategoryCounts() {
  async function count(category) {
    const params = new URLSearchParams({ select: "id", status: "eq.published", limit: "1" });
    if (category) params.set("category", "eq." + category);
    const response = await request(params, { method: "HEAD", headers: { Prefer: "count=exact" } });
    const total = response.headers.get("content-range")?.split("/")[1];
    if (total == null || !/^\d+$/.test(total)) throw new Error("Missing opportunity count");
    return Number(total);
  }
  const [total, ...values] = await Promise.all([count(), ...categories.map(count)]);
  return { total, byCategory: Object.fromEntries(categories.map((category, i) => [category, values[i]])) };
}

export async function getOpportunity(id) {
  async function find(column) {
    const params = new URLSearchParams({ select: fields, status: "eq.published", limit: "1" });
    params.set(column, "eq." + id);
    const rows = await (await request(params)).json();
    return rows[0] ? toItem(rows[0]) : null;
  }
  const legacy = await find("legacy_id");
  if (legacy) return legacy;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ? find("id") : null;
}

export async function listPublishedIds() {
  const ids = [];
  const size = 999;
  for (let offset = 0; ; offset += size) {
    const params = new URLSearchParams({
      select: "id,legacy_id", status: "eq.published", order: "id.asc",
      offset: String(offset), limit: String(size),
    });
    const rows = await (await request(params)).json();
    ids.push(...rows.map(row => row.legacy_id || row.id));
    if (rows.length < size) return ids;
  }
}


export async function getSectionCounts() {
  if (!baseUrl || !publicKey) throw new Error("Supabase public configuration is missing");
  const response = await fetch(baseUrl.replace(/\/$/, "") + "/rest/v1/rpc/section_counts", {
    method: "POST", headers: { apikey: publicKey, "Content-Type": "application/json" }, body: "{}", cache: "no-store",
  });
  if (!response.ok) throw new Error("Supabase section counts failed (" + response.status + ")");
  return response.json();
}
