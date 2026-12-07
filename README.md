# sahelalsabouni.com

الموقع الشخصي على النطاق **sahelalsabouni.com** — صفحات ثابتة (HTML/CSS/JS) تُنشر تلقائيًا عبر GitHub Pages.

## كيف يعمل النشر

```
تعديل محلي  →  git push إلى main  →  GitHub Pages يبني من الجذر  →  https://sahelalsabouni.com
```

GitHub Pages ينشر مباشرة من الفرع `main` والمجلد الجذري (`/`) — لا يوجد سير عمل Actions.
ملف `.nojekyll` يمنع معالجة Jekyll ويُنشر كل شيء كما هو.

### اللغات والمسارات

| المسار | الدور |
|---|---|
| `/` | **الصفحة الرئيسية — العربية (الأساسية)** · `canonical` + `hreflang="x-default"` |
| `/ar/` | نسخة عربية فرعية (مرآة) — تُولَّد آليًا: `python3 scripts/build-ar.py` بعد أي تعديل على `index.html` |
| `/en/` | النسخة الإنجليزية (فرعية) |

> لا تُعدّل `ar/index.html` يدويًا — يُعاد توليده من `index.html`، و`canonical` فيه يشير دائمًا إلى الجذر.

## بنية المشروع

| المسار | الوصف |
|---|---|
| `index.html` | الصفحة الرئيسية (عربي، RTL) |
| `en/index.html` | النسخة الإنجليزية |
| `assets/css/style.css` | نظام التصميم كاملًا (ألوان، خطوط، وضع ليلي) |
| `assets/js/main.js` | الوضع الليلي، قائمة الجوال، تأثيرات الظهور |
| `assets/img/favicon.svg` | أيقونة الموقع |
| `404.html` | صفحة الخطأ |
| `CNAME` | النطاق المخصص لـ GitHub Pages |
| `robots.txt` · `sitemap.xml` | تحسين الظهور في محرّكات البحث |
| `logs/` | أرشيف محلي (غير مُنشَر — مُستثنى في `.gitignore`) |

## ما الذي تعدّله عادةً

| ما تريد تغييره | المكان |
|---|---|
| الاسم / الوصف التعريفي | `index.html` ← `.hero-title` و `.hero-role` و `.hero-lead` |
| النبذة والمهارات | `index.html` ← قسم `#about` |
| الخدمات | `index.html` ← قسم `#services` |
| الأعمال والمشاريع | `index.html` ← قسم `#work` (غيّر `href` واسم المشروع) |
| البريد والتواصل | `index.html` ← قسم `#contact` (`.mail` و `action` في النموذج) |
| الألوان | `assets/css/style.css` ← متغيّرات `:root` (`--teal`, `--gold`, …) |
| الصورة الشخصية | ضع صورتك في `assets/img/` واستبدل `<div class="portrait">` بـ `<img>` |

> بعد أي تعديل: `git add -A && git commit -m "…" && git push`

## إعدادات GitHub Pages (مرة واحدة)

- **Settings → Pages → Source:** `Deploy from a branch` → Branch: `main` · Folder: `/ (root)`
- **Custom domain:** `sahelalsabouni.com`
- **Enforce HTTPS:** مُفعّل

## DNS (Regery)

| Type | Host | Value |
|---|---|---|
| A | `@` | `185.199.108.153` · `.109.153` · `.110.153` · `.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` · `8001::153` · `8002::153` · `8003::153` |
| CNAME | `www` | `Motaz3d.github.io` |

## إضافة صور جديدة (الأعمال والنشاطات)

الصور الأصلية تبقى محلية في `web/Work/` (الأعمال) و `web/Action/` (النشاطات) — مُستثناة في `.gitignore`،
والمنشور هو نسخ **WebP** محسّنة في `assets/img/` فقط (بدون بيانات EXIF/GPS).

```bash
# مرة واحدة فقط: أداة تحويل WebP
brew install webp

# 1) ضع صور JPEG في web/Work/ أو web/Action/  ثم:
python3 scripts/build-images.py    # يحوّل إلى WebP: كامل 1400px + مصغّر 700px
python3 scripts/build-gallery.py   # يعيد بناء شبكة الصور داخل الصفحتين

git add -A && git commit -m "صور جديدة" && git push
```

- `scripts/build-images.py` لا يكبّر الصور الصغيرة، ويُخرج `NN.webp` و `NN-thumb.webp`، ويحذف المخرجات القديمة للمجموعة.
- `scripts/build-gallery.py` يكتب الوسم بين `<!-- gallery:work:start -->` و `<!-- gallery:work:end -->` (وكذلك `action`).
- المعرض يستخدم أعمدة CSS (masonry) مع عارض صور يدعم لوحة المفاتيح (`Esc`، `→`، `←`).

## ترتيب الصفحة

1. **الواجهة** — الاسم والمسمّى.
2. **الأعمال** (`#work`) — صور `web/Work`.
3. **النشاطات** (`#action`) — صور `web/Action`.
4. **نبذة عن الفنان** (`#about`).
5. **تواصل** (`#contact`) — البريد: `sahelalsabouni@gmail.com`.

## تشغيل محلي

```bash
python3 -m http.server 8080
# ثم افتح http://localhost:8080
```
