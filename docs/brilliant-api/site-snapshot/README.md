# Brilliant.org — to'liq ichki resurslar snapshoti (o'rganish arxivi)

Bu papka Brilliant saytidan yozib olingan **barcha mavjud ichki fayllar** ning indeksi va to'liq inventaridir. Maqsad: arxitektura, widget protokoli, UI va ma'lumot tuzilmasini o'rganib, o'z mahsulotingizni yasash.

## Inventar (`manifest.json` da har bir fayl yo'li va hajmi bor)

| Bo'lim | Fayllar | Hajm | Nima |
| --- | --- | --- | --- |
| `widget_bundles` | 40 | 30.44 MB | **38 ta asl CloudFront bundle** (`compiledJs` + `interactivesManifest`), **424 ta Elm widget moduli**: «Polygons» bobi (88) + «How AI Works» (336) |
| `lesson_content` | 34 | 1.02 MB | 34 ta darsning to'liq `lessonContent` (70 + 10 sahifa), `LessonText/Image/Problem/Interactive/Choice/ConceptBox/Video` |
| `engine_chunks` | 88 | 7.35 MB | **Butum widget dvigateli**: Turbopack runtime + `3p0aumbrjl_nt.js` (manager, `setupInteractivesManager`, `wA`, `<custom-interactive>`), yordamchi kutubxonalar (KaTeX, Rive, MathLive, CodeMirror, Dexie) |
| `css_fonts` | 120 | 7.92 MB | 3 ta asl Panda CSS + **55 ta woff2** (CoFo Brilliant/Robert, Source Code Pro, Soleil, KaTeX) |
| `catalog_and_docs` | 9 | 1.37 MB | 74 kurslik katalog, GraphQL javob namunalari, generatsiya qilingan TypeScript client |
| `_next/static/<buildId>/` | 3 | 28 KB | `_buildManifest.js`, `_ssgManifest.js`, `_clientMiddlewareManifest.js` |
| **Jami** | **294** | **~48 MB** | |

Shuningdek ilova ichida ishlatiladigan asl audio/Rive: `public/brilliant/sounds/*.mp3`, `public/brilliant/*.riv` (avvalgi commitlarda bor).

## Qanday o'rganish kerak (tartib)

1. **API va ma'lumot sxemasi:** `docs/brilliant-api/API-SCHEMA.md`, `data/catalog.json`, `data/sample-topics-graphql.json`
2. **Dars tuzilmasi:** `courses/geometry-fundamentals/chapter-1-polygons/lessons/*.json` (70 sahifa, 7 komponent turi)
3. **Widget kodi:** `widget-bundles/polygons-angles-3.json` → `compiledJs` + `interactivesManifest`
4. **Dvigatel:** `public/_next/static/chunks/3p0aumbrjl_nt.js` → `setupInteractivesManager` (modul `732318`), `wA`, `_f` class; yuklash kodi `src/features/courses/brilliantManager.ts`
5. **1:1 ishlaydigan namuna:** `courses/geometry-fundamentals/chapter-1-polygons/index.html` (offline ochiladi)
6. **O'z mahsulot uchun reja:** `docs/brilliant-api/WIDGET-ENGINE-AUDIT.md`, `OWN-ENGINE-PLAN.md`

## To'liq crawl natijasi (2027-01-01, `full-crawl-summary.json`)

`scripts/download-brilliant-widgets.py --all` bilan katalogdagi **barcha 74 kurs** qayta ishlandi:

| Ko'rsatkich | Qiymat |
| --- | --- |
| Kurslar | **74 / 74** |
| Darslar (muvaffaqiyatli) | **3 022 / 3 213 (94.1%)** |
| Xatolar | 191 (165 ta paywall/level-check, 20 DNS, 6 network timeout) |
| Dars kontenti JSON | **3 028 fayl, 98.7 MB** |
| Widget bundle JSON | **3 022 fayl, 3 176 MB (~3.1 GB)** |
| Noyob Elm widget modullari | **30 720** |
| Toolkit | **1** (`ElmConfigElmToolkit`) |
| Jami hajm | **6 050 fayl, ~3.27 GB** |

Yo'l: `docs/brilliant-api/all-courses/<course-slug>/{lessons,widget-bundles}/`.
Xatolar ro'yxati: `full-crawl-report.json` (`error` maydoni) va `full-crawl.err`.
Qayta urinish: xuddi shu `--all` buyrug'i faqat yuklanmagan/xato bergan darslarni qayta oladi.

> **Eslatma:** ~3.27 GB hajm GitHub'ga push qilinmadi (lokal tadqiqot arxivi sifatida qoldirildi). Faqat hisobot va qo'llanma push qilindi.

## Chegara (vijdonan)

Bu **saytdagi 74 ta kursning barcha ~3 000 darsi va ularning barcha media fayllarini** o'z ichiga olmaydi — biz to'liq ko'chirgan 2 ta kontent to'plami («Polygons» bobi + «How AI Works» kursi) va butun umumiy frontend dvigateli + katalog. Qolgan kurslarning dars/widget bundle'larini o'zingiz qo'shish uchun:

```powershell
$env:BRILLIANT_SESSION_COOKIE = "..."
$env:BRILLIANT_CSRF_TOKEN = "..."
$env:BRILLIANT_CF_CLEARANCE = "..."
python scripts/download-brilliant-widgets.py --slug <course-slug> --engine
```

Imzolangan CloudFront havolalar vaqtinchalik, ba'zi darslar login/Premium/content-metering talab qiladi. Asl matn, CSS, shrift va widget kodi mualliflik huquqi bilan himoyalangan — faqat lokal o'rganish uchun.
