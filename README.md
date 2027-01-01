# CITY-1 — المدينة الأولى

محاكاة ويب لمدينة فيها ١٢ مواطن ذكاء اصطناعي، واجهة عربية RTL، والعقل المحلي (BDI) شغال من غير أي مفاتيح API.

## اللينك الشغّال

https://ahmed201027.github.io/city1/

مستضاف مجانًا على GitHub Pages من نفس الريبو (فرع `main`، مجلد `/`). مفيش كارت ولا دومين مدفوع.

## الملفات

- `index.html` — النسخة المنشورة: الموقع كله في ملف واحد (HTML + CSS + JS مضمومين جوّه). دي اللي GitHub Pages بيقدّمها.
- `city1-96ce7d97.zip` — سورس المشروع (React + Vite + `/api/think`) زي ما اتسلّم بالظبط.

## إعادة النشر بعد أي تعديل

1. `npm install` ثم `npm run build` (لو هتنشر على مسار فرعي زي `/city1/` لازم `base: './'` في `vite.config.ts` أو `npx vite build --base=./`).
2. حوّل ناتج البناء لملف واحد: خد `dist/index.html` وبدّل `<script src="./assets/...">` بمحتوى الـ JS جوه `<script type="module">`، و`<link rel="stylesheet">` بمحتوى الـ CSS جوه `<style>`.
3. من الريبو: **Add file → Upload files** → ارفع `index.html` الجديد → **Commit changes**.
4. GitHub Pages بيبني تلقائيًا في حدود دقيقة، والصفحة بتتحدّث على نفس اللينك.

## ملاحظة عن `/api/think`

GitHub Pages استضافة ثابتة (static)، فـ `POST /api/think` بيرجع 405 والتطبيق بيتحوّل تلقائيًا للعقل المحلي (بيظهر "Local Brain" في الشريط العلوي) من غير أي أخطاء للمستخدم.

لو عايز تشغّل مزوّد AI حقيقي (Gemini / Groq / OpenRouter) لازم استضافة فيها Functions زي Vercel أو Cloudflare Pages، وتحط المفاتيح في Environment Variables — والمفاتيح عمرها ما توصل للمتصفح.
