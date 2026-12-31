# Brilliant.org API tuzilmasi (tadqiqiy paket)

`reverse-api-engineer` (rae v0.20.0) yordamida 2026-12-31 kuni `https://brilliant.org/courses/` ochiq sahifasidan yozib olingan haqiqiy tarmoq trafiki (258 ta HAR yozuvi) asosida tayyorlangan.

**Maqsad:** saytning API arxitekturasi, so'rovlar, javob shakllari va ma'lumotlar ierarxiyasini aniq hujjatlashtirish hamda ochiq katalog ma'lumotini JSON ko'rinishida saqlash.

## Paket tarkibi

| Fayl | Nima | Hajmi / tarkibi |
| --- | --- | --- |
| `API-SCHEMA.md` | Endpointlar, GraphQL operatsiyalari, JSON sxemalari, tiplar, ishlash tartibi | To'liq texnik ma'lumotnoma |
| `client/api_client.ts` | rae yaratgan o'qish-only TypeScript klienti | 754 qator, 3 ta endpoint |
| `client/README.md` | Klientning o'zi bo'yicha qo'llanma (inglizcha) | Chevklar, `robots.txt`, pace |
| `client/package.json`, `.env.example`, `package-lock.json` | Klient konfiguratsiyasi | Minimal (tsx, typescript) |
| `data/catalog.json` | **To'liq katalog: 74 kurs, 625 bob, 3241 dars tuguni** | ~2.5 MB |
| `data/sample-topics-graphql.json` | `GetTopicsPage` GraphQL javobining kesilgan namunasi | 1 learning path + 2 arxiv kurs |
| `data/sample-course-detail.json` | `courseV2` javobining to'liq xom namunasi (`how-llms-work`) | ~66 KB |

> **Maxfiylik:** xom HAR (`recording.har`) va `.env` ushbu paketga kiritilmagan — ularnda cookie/session ma'lumotlari bo'lishi mumkin. Faqat ochiq ma'lumotlar va neytral konfiguratsiya saqlandi.

## Qisqa xulosa

Brilliant.org yagona "REST API" emas. U **Next.js SSR + Apollo GraphQL + Next.js `_next/data` JSON** aralashmasidan foydalanadi:

1. **`POST /graphql`** — sahifaning asosiy ma'lumotlari (`GetTopicsPage` orqali o'quv yo'llari, darajalar, kurslar va arxiv kurslar).
2. **`GET /_next/data/<buildId>/en/courses/<slug>.json?slug=<slug>`** — har bir kursning batafsil tuzilmasi (`courseV2`, `gameboardV2.levels[].nodesV2[]`).
3. **`GET /courses/`** — joriy `buildId` olish uchun HTML (`"buildId":"..."`).

Ierarxiya:

```text
LearningPath (MATH / PROGRAMMING_CS / DATA_SCIENCE / ...)
  └─ levels[] (number: 1..N)
       └─ courses[]  (Course: id, slug, title, description, imageUrl, isNew, retiringOn)
            └─ gameboardV2.levels[]  (bob: slug, name, descriptionBullet1/2, contentAccessStatus)
                 └─ nodesV2[]  (dars: __typename, lessonSlug, nodeKey, title, contentUrl, ...)
```

Olingan katalog bo'yicha: **13 ta o'quv yo'li**, **74 ta noyob kurs** (68 ta faol sitemap + 6 ta arxiv), **625 ta bob**, **3241 ta dars/tugun**.

## Ma'lumotni qayta yuklab olish

```bash
cd docs/brilliant-api/client
npm install          # yoki mavjud node_modules bilan: npx tsx api_client.ts
npx tsx api_client.ts > ../data/catalog.json
```

Foydali parametrlar:

```bash
npx tsx api_client.ts --limit 3              # tezkor tekshiruv
npx tsx api_client.ts --slug how-llms-work   # bitta kurs
npx tsx api_client.ts --concurrency 1        # ketma-ket so'rov
```

Klient har bir so'rov orasida 300 ms kutadi (`BRILLIANT_DELAY_MS`), 20 s timeout, `User-Agent: api-client/1.0`. 401/403/429 yoki boshqa xatoda darhol to'xtaydi (429 = sekinlashing).

## Muhim cheklovlar va shartlar

- **`difficulty` maydoni yo'q.** Ochiq katalog va kurs ma'lumotlarida qiyinlik darajasi (rating) yo'q; klient uni taxmin qilmay `null` qaytaradi.
- **Faqat ochiq meta-ma'lumotlar.** Savol matnlari, yechimlar, Premium/dars ichidagi kontent, foydalanuvchi progressi bu paketga kirmaydi — ular login/obuna talab qiladi va olinmadi.
- **`buildId` o'zgaruvchan.** Next.js deploy qilinganda `/_next/data/<buildId>/...` yo'li o'zgaradi; klient uni har safar `/courses/` dan jonli o'qiydi.
- **Huquqiy eslatma.** `robots.txt` `/courses/`, `/graphql`, `/_next/data/` ni taqiqlamaydi (`/account/*`, `/classroom/`, `/profile/*/followers`, `/profile/*/following`, `/testing/*` taqiqlangan), lekin bu foydalanishga ruxsat degani emas — Brilliantning [Terms of Use](https://brilliant.org/terms-of-use/) shartlarini o'zingiz tekshiring. Faqat o'qish so'rovlari, minimal tezlik, shaxsiy ma'lumot yo'q.
- **rae yugurishi natijasi:** `run_id=753b3e80972e`, `status=ok`, `cost=$0.00` (`opencode` / `big-pickle`), `secret_in_report` ogohlantirishi (hisobot tarkibida credential bo'lgani uchun rae uni tashlab yuborgan; paketga kiritilmagan).
