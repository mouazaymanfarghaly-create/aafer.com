import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";
import app from "./firebase";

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
  const error = imageFileError(file);
  if (error) throw new Error(error);
  try {
    const imageRef = ref(getStorage(app), "admin-images/" + crypto.randomUUID() + "." + extensions[file.type]);
    await uploadBytes(imageRef, file, { contentType: file.type });
    return await getDownloadURL(imageRef);
  } catch (err) {
    console.error("Image upload failed:", err);
    throw new Error("تعذر رفع الصورة. حاول مرة أخرى أو احفظ بدون صورة.");
  }
}

