# AAFER
منصة الفرص العالمية. Next.js + Supabase.

## التشغيل
1. انسخ `.env.example` إلى `.env.local` واملأ رابط مشروع Supabase والمفتاح العام (publishable).
2. `npm install` ثم `npm run dev`.

## إضافة مشرف
1. من Supabase: Authentication > Users > Add user (إيميل وكلمة مرور).
2. من SQL Editor:
   `insert into public.admins (id, email) select id, email from auth.users where email = 'you@example.com';`
3. ادخل على `/admin`.

لإيقاف مشرف: `update public.admins set active = false where email = 'you@example.com';`
