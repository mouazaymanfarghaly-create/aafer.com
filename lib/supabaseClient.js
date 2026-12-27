import { createClient } from "@supabase/supabase-js";

let client;

// يتنشأ عند أول استخدام عشان البناء ما يفشلش لو الإعدادات مش موجودة
export function supabase() {
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    );
  }
  return client;
}

export async function isActiveAdmin(userId) {
  const { data, error } = await supabase().from("admins").select("active").eq("id", userId).maybeSingle();
  if (error) throw error;
  return data?.active === true;
}

export function loginErrorMessage(error) {
  if (error?.code === "invalid_credentials") return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
  if (error?.code === "email_not_confirmed") return "البريد الإلكتروني لسه متأكدش.";
  if (error?.status === 429) return "محاولات كثيرة. حاول مرة أخرى لاحقًا.";
  return "تعذر تسجيل الدخول. حاول مرة أخرى.";
}
