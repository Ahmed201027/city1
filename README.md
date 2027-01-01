# CITY-1 — المدينة الأولى (v3.1)

محاكاة ويب لمدينة فيها **٤٠ مواطن ذكاء اصطناعي**، واجهة عربية RTL، فيها حكومة وعرائض وانتخابات، والعقل المحلي (BDI) شغال من غير أي مفاتيح API.

## اللينك الشغّال

https://ahmed201027.github.io/city1/

مستضاف مجانًا على GitHub Pages من نفس الريبو (فرع `main`، مجلد `/`). مفيش كارت ولا دومين مدفوع.

## الملفات

| الملف | إيه هو |
|---|---|
| `index.html` | النسخة المنشورة: الموقع كله في ملف واحد (HTML + CSS + JS مضمومين). دي اللي GitHub Pages بيقدّمها. |
| `state.json` + `digest.json` | حالة المدينة الحيّة + ملخص «وانت بعيد». التطبيق بيقراهم من جذر الموقع عند الفتح؛ من غيرهم بيبدأ مدينة جديدة من يوم ١. |
| `tick.mjs` | مشغّل التقدم بدون متصفح (مبني مسبقًا من `scripts/tick.ts` بـesbuild، مش محتاج `npm install`). |
| `.github/workflows/tick.yml` | بيشغّل `node tick.mjs 3` كل ١٥ دقيقة (و يدويًا من Actions) ويعمل commit لـ`state.json` و`digest.json`. |
| `city1-v3.1-source.zip` | سورس v3.1 (React + Vite + `api/think` + `scripts/tick.ts`). |
| `city1-96ce7d97.zip` | سورس v1 الأصلي. |

## إزاي المدينة بتتقدّم لوحدها

`city-tick` workflow كل ١٥ دقيقة: `node tick.mjs 3` (٣ ساعات لعب) → commit لـ`state.json` و`digest.json` → GitHub Pages بينشر التحديث. إعدادات مطلوبة (متظبطة بالفعل): Settings → Actions → General → Workflow permissions = **Read and write**.

## إعادة النشر بعد أي تعديل في الكود

1. `npm install` ثم `npx vite build --base=./` (المسار الفرعي `/city1/` محتاج `base: './'`).
2. حوّل `dist/index.html` لملف واحد: بدّل `<script src="./assets/...">` بمحتوى الـ JS جوه `<script type="module">`، و`<link rel="stylesheet">` بمحتوى الـ CSS جوه `<style>`.
3. من الريبو: **Add file → Upload files** → ارفع `index.html` (ولو اتغيرت الحالة، ارفع `state.json` و`digest.json`) → **Commit changes**.
4. GitHub Pages بيبني في حدود دقيقة، والصفحة بتتحدّث على نفس اللينك.

لو عدّلت `scripts/tick.ts`، لازم تعيد بناء `tick.mjs`:
`npx esbuild scripts/tick.ts --bundle --platform=node --format=esm --outfile=tick.mjs` ثم ترفعه.

## ملاحظة عن `/api/think`

GitHub Pages استضافة ثابتة، فـ `POST /api/think` بيرجع 405 والتطبيق بيتحوّل تلقائيًا للعقل المحلي (بيظهر "Local Brain" في الشريط العلوي) من غير أي أخطاء للمستخدم.

لو عايز مزوّد AI حقيقي (Gemini / Groq / OpenRouter) لازم استضافة فيها Functions زي Vercel أو Cloudflare Pages + المفاتيح في Environment Variables — والمفاتيح عمرها ما توصل للمتصفح.
