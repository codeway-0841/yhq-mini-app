# 1-kurs: How AI Works (`how-llms-work`)

Birinchi kurs sifatida tanlandi (7 bob, 31 dars, 185 savol; `PROGRAMMING_CS`). Foydalanuvchining o'z login sessiyasi bilan to'liq yozib olindi.

## Fayllar

| Fayl / papka | Tarkibi |
| --- | --- |
| `course.json` | Ochiq katalogdan olingan kurs/bob/dars metama'lumoti |
| `chapters/*.json` | 7 ta bob alohida JSON |
| `full-with-widgets.json` | **To'liq kurs: 31 dars, 185 savol** (prompt, options, correctOptionIndices, solutionSteps, difficulty, widget manifest) |
| `lessons/*.json` | 31 ta dars alohida to'liq JSON |
| `widget-bundles/*.json` | **35 ta asl widget bundle'i** (31 dars + 4 practice), 28.2 MB, `compiledJs` + `interactivesManifest` |
| `widget-bundles/manifest.json` | Bundle'lar indeksi (imzosiz `urlBase`, hash'lar, modul kalitlari) |
| `client/` | rae yaratgan 62 KB TypeScript klienti (`BRILLIANT_*` env orqali qayta yuklash uchun; `.env` yo'q) |

Statistika: `lessonProblems: 79`, `inlineChoices: 94`, `practiceQuestions: 12`, `multipleChoice: 63` (tasdiqlangan), `wordBank: 10`, `interactive: 18`; widget modullari jami **336** ta.

## Ilovaga o'tkazish

`kivvi-import/bank.json` — 7 bob + 63 tasdiqlangan multiple-choice savol, KIVVI content-bank validatoridan o'tgan (faqat tuzilmani o'rganish uchun; ilova bundle'iga kirmaydi). Qolgan 122 ta savol (word bank / interactive / inline choice) to'liq JSON sifatida shu papkada saqlangan.

## Huquqiy eslatma

Brilliant Terms of Use avtomatik yig'ish va kontentni ko'paytirishni ochiq ruxsat etmaydi. Faqat o'zingizga tegishli yoki yozma ruxsat etilgan sessiya/kontentdan foydalaning; `.env` (cookie/token) hech qachon repo'ga qo'yilmagan.
