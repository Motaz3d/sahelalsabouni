# sahelalsabouni.com

الموقع الشخصي على النطاق **sahelalsabouni.com** — صفحات ثابتة (HTML/CSS/JS) تُنشر تلقائيًا عبر GitHub Pages.

## كيف يعمل النشر

```
تعديل محلي  →  git push إلى main  →  GitHub Actions  →  https://sahelalsabouni.com
```

سير العمل: `.github/workflows/deploy.yml` (رفع المستودع كاملًا كـ artifact إلى Pages).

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

- **Settings → Pages → Source:** GitHub Actions
- **Custom domain:** `sahelalsabouni.com`
- **Enforce HTTPS:** يُفعّل بعد إصدار الشهادة

## DNS (Regery)

| Type | Host | Value |
|---|---|---|
| A | `@` | `185.199.108.153` · `.109.153` · `.110.153` · `.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` · `8001::153` · `8002::153` · `8003::153` |
| CNAME | `www` | `Motaz3d.github.io` |

## إضافة صور جديدة (معرض الأعمال)

الصور الأصلية تبقى محلية في `web/Work/` و `web/Action/` (مُستثناة في `.gitignore`)،
والمنشور هو النسخ المحسّنة في `assets/img/` فقط.

```bash
# 1) ضع صور JPEG في web/Work/ أو web/Action/  ثم:
python3 scripts/build-images.py    # يحسّن الصور: حجم كامل 1400px + مصغّرات 700px
python3 scripts/build-gallery.py   # يعيد بناء شبكة الصور داخل الصفحتين

git add -A && git commit -m "صور جديدة" && git push
```

- `scripts/build-images.py` لا يكبّر الصور الصغيرة، ويُخرج `NN.jpg` و `NN-thumb.jpg`.
- `scripts/build-gallery.py` يكتب الوسم بين `<!-- gallery:work:start -->` و `<!-- gallery:work:end -->` (وكذلك `action`).
- المعرض يستخدم أعمدة CSS (masonry) مع عارض صور يدعم لوحة المفاتيح (`Esc`، `→`، `←`).

## تشغيل محلي

```bash
python3 -m http.server 8080
# ثم افتح http://localhost:8080
```
