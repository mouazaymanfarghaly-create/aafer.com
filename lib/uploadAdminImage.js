import { supabase } from "./supabaseClient";

const extensions = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export function imageFileError(file) {
  if (!file) return "";
  if (!extensions[file.type]) return "اختر صورة بصيغة JPG أو PNG أو WebP أو GIF.";
  if (file.size > 5 * 1024 * 1024) return "حجم الصورة يجب ألا يزيد عن 5 ميجابايت.";
  return "";
}

export async function uploadAdminImage(file) {
  const problem = imageFileError(file);
  if (problem) throw new Error(problem);
  const bucket = supabase().storage.from("admin-images");
  const path = crypto.randomUUID() + "." + extensions[file.type];
  const { error } = await bucket.upload(path, file, { contentType: file.type });
  if (error) {
    console.error("Image upload failed:", error);
    throw new Error("تعذر رفع الصورة. حاول مرة أخرى أو احفظ بدون صورة.");
  }
  return bucket.getPublicUrl(path).data.publicUrl;
}
