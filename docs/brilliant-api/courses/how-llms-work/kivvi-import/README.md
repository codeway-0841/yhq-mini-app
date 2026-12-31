# Brilliant — How AI Works (faqat tuzilmani o'rganish uchun import namunasi)

Bu fayl **ilovaga joylashtirish uchun emas**, balki KIVVI content-bank formatiga o'tkazish mexanikasini sinab ko'rish uchun yaratilgan namuna. Brilliant matnlari mualliflik huquqi bilan himoyalangan; o'zbek mahsulotida faqat o'zingiz/mentorlaringiz yozgan kontentdan foydalaning.

Manba: `docs/brilliant-api/courses/how-llms-work/full-with-widgets.json` (rae orqali foydalanuvchining o'z sessiyasidan yozib olingan: 31 dars, 185 savol, widget ma'lumotlari bilan).

## `bank.json`

KIVVI content-bank formatiga o'tkazilgan qism:
- `topics`: 7 ta bob (`chapter-1` … `chapter-7`)
- `items`: 63 ta tasdiqlangan `multiple_choice` savol (`answerVerifiedLocally: true`, 2–4 variant)
- `correctAnswer`: `A1`…`A4`, `explanationUz/Ru`: `solutionSteps` / `solutionText`
- `difficulty`: `BASIC` → `easy`, `HARD` → `hard`, noma'lum → `medium`
- `source`: kurs, dars va widget (`assetName`)

Tekshiruv: `npx tsx scripts/content-bank.ts validate content-banks/brilliant-how-llms-work/bank.json` → ✅

## Qolgan 122 ta savol

`inline_choice` (94), `interactive` (18), `word_bank` (10) turlari KIVVIning `A1..A4` formatiga to'g'ridan-to'g'ri mos kelmaydi. Ularning to'liq widget JSON'lari `docs/brilliant-api/courses/how-llms-work/lessons/*.json` va `full-with-widgets.json` ichida saqlangan.

## Import qilishdan oldin (muhim)

1. **Tarjima:** `questionUz`, `questionRu`, `optionsUz`, `optionsRu`, `nameUz`, `nameRu`, `explanationUz`, `explanationRu` maydonlarida hozircha **Inglizcha** matn turibdi (validator formatni tekshiradi, tilni emas). Admin bulk import qilishdan oldin UZ/RU tarjimasi to'ldirilishi shart.
2. **Huquq:** Brilliant kurs kontenti mualliflik huquqi bilan himoyalangan. Faqat foydalanishga ruxsatingiz bor materiallarni ilovaga joylang.
3. **Export:** tarjimadan keyin `npx tsx scripts/content-bank.ts export content-banks/brilliant-how-llms-work/bank.json --out content-banks/out` va `/api/admin/questions/bulk-import`.
