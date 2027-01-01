# Barcha widgetlar va widget dvigatelini qanday olish / yuklab olish

## 1. Widgetlar qayerdan olinadi?

Brilliant da **"barcha widgetlarni bitta URL dan yuklab olish" degan endpoint yo'q**. Har bir dars sahifasi o'z widget to'plamini alohida beradi:

1. `GET https://brilliant.org/courses/<course>/<chapter>/<lesson>/` (foydalanuvchi sessiyasi bilan)
2. HTML ichidagi `<script id="__NEXT_DATA__">` → `props.pageProps...lesson`:
   - `lesson.assetBundleUrl` — **imzolangan CloudFront URL** (muddati cheklangan)
   - `checkPracticeSet.cdnUrl` — mashq to'plami bundle'i (agar bor)
3. Shu CloudFront URL ga **cookie'siz** GET → JSON:
   - `compiledJs` — barcha Elm widgetlarining kompilyatsiya qilingan kodi
   - `interactivesManifest` — `{ assetName: { toolkit, data.moduleName } }` (qaysi widget qaysi Elm moduliga mosligi)
   - `universeCommit`, `packageUniverseHash`, `universeState`

Shu sababli yangi kurs/bob uchun har bir dars sahifasini alohida o'qib, bundle'larini yuklab olish kerak.

## 2. Widget dvigateli (engine) qayerdan olinadi?

Elm kodi yalang'och ishlamaydi — Brilliantning **Interactives Manager** i kerak:

| Qism | Manba | Lokal yo'l |
| --- | --- | --- |
| Turbopack runtime + manager chunk'lari | `/_next/static/chunks/*.js` (88 ta fayl) | `public/_next/static/chunks/` |
| `setupInteractivesManager` (modul `732318`) | `3p0aumbrjl_nt.js` | `public/_next/static/chunks/3p0aumbrjl_nt.js` |
| `<custom-interactive>` / `<katex-element>` Web Component | yuqoridagi manager ichida | `src/features/courses/brilliantManager.ts` orqali yuklanadi |
| Asl Panda CSS + 55 shrift | `/_next/static/chunks/*.css`, `/_next/static/media/*.woff2` | `public/brilliant/polygons/assets/` |
| Manifest (87 chunk ro'yxati) | avtomatik yaratilgan | `public/brilliant/polygons/chunks.json` |

`brilliantManager.ts` runtime'ni ishga tushiradi, chunk'larni 4 tadan partiyalarda yuklaydi (429 oldini olish uchun), `setupInteractivesManager(...)` ni chaqiradi va `compiledJs` ni `(0, eval)` bilan `window.Elm` ga yozadi.

## 3. Hozirgacha yuklanganlar (to'liq inventar)

| Papka | Bundle'lar | Noyob Elm modullari | Hajm |
| --- | --- | --- | --- |
| `docs/brilliant-api/courses/geometry-fundamentals/chapter-1-polygons/widget-bundles/` | 3 (3 dars) | **88** | 2.19 MB |
| `docs/brilliant-api/courses/how-llms-work/widget-bundles/` | 35 (31 dars + 4 practice) | **336** | 28.21 MB |
| **Jami widget kodi** | **38** | **424** | **30.4 MB** |
| `public/_next/static/chunks/` + `public/brilliant/polygons/assets/` | 88 JS + 3 CSS + 55 woff2 | engine | ~15 MB |

Yuqoridagi **«Polygons» bobining barcha 88 ta widget'i to'liq yuklangan** — bu bobda boshqa widget yo'q. Katalogdagi 74 kursning qolgan darslari uchun quyidagi skript ishlatiladi.

## 4. Yangi kurs/widgetlarni yuklash skripti

`scripts/download-brilliant-widgets.py` (Python 3.10+, qo'shimcha paket kerak emas):

```powershell
# Sessiya (o'zingizning Chrome'ingizdan, hech qayerga commit qilmang)
$env:BRILLIANT_SESSION_COOKIE = "..."
$env:BRILLIANT_CSRF_TOKEN = "..."
$env:BRILLIANT_CF_CLEARANCE = "..."

# Bitta dars
python scripts/download-brilliant-widgets.py --url "https://brilliant.org/courses/geometry-fundamentals/introduction-73/polygons-angles-3/"

# Butun kurs (katalogdagi barcha darslar)
python scripts/download-brilliant-widgets.py --slug geometry-fundamentals --out docs/brilliant-api/courses/geometry-fundamentals/full

# Faqat bitta bob + engine yangilash
python scripts/download-brilliant-widgets.py --slug geometry-fundamentals --chapter introduction-73 --engine
```

Skript:
- `__NEXT_DATA__` dan `assetBundleUrl` / `cdnUrl` ni ajratadi
- xom bundle JSON'lari va `manifest.json` (imzosiz `urlBase`) yozadi
- `--engine` bilan yangi JS chunk'larini `public/_next/static/chunks/` ga qo'shadi
- cookie/token'ni faylga yozmaydi va ekranga chiqarmaydi

## 5. Ilovada ko'rish

`#/rejimlar` → **«Geometriya 1:1»** yoki to'g'ridan-to'g'ri `#/brilliant/polygons`.

## 6. Cheklovlar

- Imzolangan CloudFront URL'lar vaqtinchalik — qayta yuklash uchun yangi dars so'rovi kerak.
- `contentMetering` / Premium huquqi ba'zi darslarni cheklashi mumkin (sessiyaga bog'liq).
- Asl matn, CSS, shrift va widget kodi mualliflik huquqi bilan himoyalangan; bu arxiv faqat tuzilmani o'rganish va o'zbek mentorlari uchun o'z kontentini shu mexanizmda yaratish uchun mo'ljallangan.
