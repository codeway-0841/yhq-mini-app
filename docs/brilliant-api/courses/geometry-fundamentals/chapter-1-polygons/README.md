# Brilliant 1:1 — Geometry and Measurement / Polygons (1 ta bob)

`geometry-fundamentals` kursining **1-bobi («Polygons», 3 dars)** to'liq 1:1 ko'rinishda qayta ijro etiladi.

## Qanday ochish

`index.html` ni brauzerda oching (offline ishlaydi, login/Internet talab qilmaydi):
```text
docs/brilliant-api/courses/geometry-fundamentals/chapter-1-polygons/index.html
```

## Nima 1:1

| Qatlam | Manba |
| --- | --- |
| CSS va shriftlar | Saytdan olingan asl 3 ta Panda CSS (1.3 MB) + 55 ta `CoFo Brilliant` / `CoFo Robert` / `Source Code Pro` woff2 (`assets/`) |
| Dars kontenti | `lessons/*.json` — 3 dars, **70 sahifa**, 88 ta komponent (`LessonText`, `LessonImage`, `LessonInteractive`, `LessonProblem`, `LessonConceptBox`, `LessonChoice`) |
| Widget'lar | `widget-bundles/*.json` — asl CloudFront bundle'lari (`compiledJs` + `interactivesManifest`), **88 ta Elm moduli**, ~2.2 MB JS |
| Widget runtime | Izolyatsiya qilingan iframe da `window.Elm.<moduleName>.init({ flags, node })`, asl flag'lar (`visualizationKey`, `initialWidth`, `interactiveType`, `location: 'v3-lesson'`, `solvableAttemptBehavior`) va portlar (`fromInteractiveToManager` ↔ `fromManagerToInteractive`: `CheckCorrectness`, `CanCheckCorrectnessChanged`, `MarkCorrect`, `MarkIncorrect`, `GetDomElements` → `GotDomElements`) |
| Chrome | Brilliant 1:1 tepa progress bar + pastki Check / Correct / Incorrect / «Why?» / «Continue» paneli |

Darslar:
1. `polygons-angles-3` — Angles in Polygons (16 sahifa, 30 modul)
2. `external-angles` — Exterior and Interior Angles (27 sahifa, 33 modul)
3. `polygon-angle-relationships` — Polygon Angle Relationships (27 sahifa, 25 modul)

## Cheklov

Bu **lokal 1:1 replay**: javob tekshiruvi va fikr-mulohaza to'g'ridan-to'g'ri Elm widget portlari orqali brauzerda ishlaydi (Brilliant serveriga hech qanday so'rov yuborilmaydi). Cookie/token saqlanmagan; `manifest.json` da faqat imzosiz `urlBase` bor.

Huquqiy eslatma: Brilliant CSS, matnlari va widget kodlari mualliflik huquqi bilan himoyalangan — bu papka faqat tuzilmani o'rganish uchun lokal arxiv, ilova bundle'iga kiritilmaydi.
