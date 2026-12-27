import { supabase } from "./supabaseClient";
import { saveOpportunity, toItem } from "./adminData";

export async function listPartnerships(publishedOnly = false) {
  let query = supabase().from("opportunities").select("*").eq("category", "partnership")
    .order("created_at", { ascending: false, nullsFirst: false });
  if (publishedOnly) query = query.eq("status", "published");
  const { data, error } = await query;
  if (error) throw error;
  return data.map(row => ({ ...toItem(row), organization: row.subcategory || "" }));
}

export async function savePartnership(id, form, userId) {
  await saveOpportunity(id, { ...form, category: "partnership", subcategory: form.organization }, userId);
}
