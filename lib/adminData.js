import { supabase } from "./supabaseClient";
import { makeSearchTerms } from "./search";

const COLUMNS = {
  title: "title", category: "category", subcategory: "subcategory", description: "description",
  country: "country", deadline: "deadline", funding: "funding", officialUrl: "official_url",
  imageUrl: "image_url", status: "status",
};

export function toItem(row) {
  const item = { id: row.id, createdAt: row.created_at };
  for (const [key, column] of Object.entries(COLUMNS)) item[key] = row[column] ?? "";
  return item;
}

export function toRow(item) {
  const row = {};
  for (const [key, column] of Object.entries(COLUMNS)) row[column] = String(item[key] ?? "").trim();
  row.status = item.status === "draft" ? "draft" : "published";
  row.search_terms = makeSearchTerms(item.title, item.subcategory, item.country).join(" ");
  return row;
}

export async function saveOpportunity(id, item, userId) {
  const row = { ...toRow(item), updated_at: new Date().toISOString(), updated_by: userId };
  const table = supabase().from("opportunities");
  const query = id ? table.update(row).eq("id", id) : table.insert({ ...row, created_by: userId });
  const { data, error } = await query.select("id");
  if (error) throw error;
  if (!data.length) throw new Error("Not saved: no permission or missing row");
}

export async function deleteOpportunity(id) {
  const { data, error } = await supabase().from("opportunities").delete().eq("id", id).select("id");
  if (error) throw error;
  if (!data.length) throw new Error("Not deleted: no permission or missing row");
}

export async function listOpportunities(offset, size) {
  const { data, error } = await supabase().from("opportunities").select("*")
    .order("created_at", { ascending: false, nullsFirst: false }).order("id")
    .range(offset, offset + size - 1);
  if (error) throw error;
  return data.map(toItem);
}

export async function countOpportunities() {
  async function count(status) {
    let query = supabase().from("opportunities").select("id", { count: "exact", head: true });
    if (status) query = query.eq("status", status);
    const { count: total, error } = await query;
    if (error) throw error;
    return total || 0;
  }
  const [total, published, draft] = await Promise.all([count(), count("published"), count("draft")]);
  return { total, published, draft };
}

// كل الروابط والعناوين الموجودة، لمنع تكرارها عند الاستيراد
export async function listExisting() {
  const all = [];
  const size = 1000;
  for (let offset = 0; ; offset += size) {
    const { data, error } = await supabase().from("opportunities").select("title,official_url")
      .order("id").range(offset, offset + size - 1);
    if (error) throw error;
    all.push(...data.map(row => ({ title: row.title, officialUrl: row.official_url })));
    if (data.length < size) return all;
  }
}

export async function insertOpportunities(records, userId) {
  const rows = records.map(record => ({
    ...toRow({ category: "scholarship", ...record }), created_by: userId, updated_by: userId,
  }));
  const { error } = await supabase().from("opportunities").insert(rows);
  if (error) throw error;
}
