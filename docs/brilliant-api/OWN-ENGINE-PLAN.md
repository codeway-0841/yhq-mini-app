# O'zimizning Brilliant-tipdagi widget dvigatelimiz: texnik reja

## 1. Imkoniyat bahosi: **HA, qurish mumkin — ~70% allaqachon KIVVI'da bor**

Audit natijasi (`WIDGET-ENGINE-AUDIT.md`): Brilliant'da interaktiv widgetlar uchun **bitta** `ElmConfigElmToolkit` va **bitta** umumiy manager bor, xilma-xillik esa darsga kompilyatsiya qilingan Elm modullaridan keladi. Bu arxitekturani Elm/CloudFront/Turbopack'siz, **toza React + server-authoritative backend** bilan to'liq takrorlash mumkin.

KIVVI'da mavjud poydevor (tekshirilgan):

| Qatlam | KIVVI'da bor | Holat |
| --- | --- | --- |
| 1:1 practice chrome | `BrilliantPracticeHeader`, `BrilliantPracticeFeedbackDock`, `BrilliantCompletionContent` (`src/shared/components/`) | ✅ tayyor |
| Widget step dvigateli | `BrilliantInteractiveEngine.tsx` — **36 ta `InteractiveStepSpec` turi**, 10 ta `Brilliant*Widgets.tsx` oilasi (~295 KB) | ✅ tayyor |
| Kurs xaritasi | `BrilliantCourseMap.tsx`, `course-map.css`, Rive tugunlar | ✅ tayyor |
| Ovoz / animatsiya | `public/brilliant/sounds/*.mp3` (asl effektlar), `public/brilliant/*.riv` | ✅ tayyor |
| Dizayn tokenlari | `src/index.css` (`--p-canvas:#141414`, `--p-fg`, `--p-primary`) | ✅ tayyor |
| Server scoring + idempotency | `shared/ai-courses.ts`, `course_interactive_payloads`, `course_interactive_completions`, `GET/POST .../interactive` | ✅ tayyor (4 mashq turi) |
| O'zbek kurs kontenti | `server/interactive-course-content.ts` (7 bob, 31 dars, 62 mashq), DB da seed qilingan | ✅ tayyor |
| Bilingual UI | `src/shared/i18n/index.ts` (UZ/RU) | ✅ tayyor |

**Yetishmayotgan qism (asosiy ish):** `BrilliantInteractiveEngine` hozir **mahalliy** (client'da) ishlaydi va yakuniy baho `TopicCheck` ga topshiriladi. Uni server-authoritative scoring, idempotent coin va progress bilan bog'laydigan **yagona Course Runner** kerak; shuningdek mentorlar uchun widget muallifligi sxemasi.

## 2. Arxitektura xaritasi: Brilliant → KIVVI

| Brilliant | KIVVI (o'zimizniki) |
| --- | --- |
| Turbopack runtime + `setupInteractivesManager` | React komponentlar (`BrilliantInteractiveEngine` + `InteractiveLessonRunner`) |
| `<custom-interactive>` + ShadowRoot + Elm `init` | React `<WidgetRenderer>` (shartli render, tip bo'yicha) |
| `compiledJs` + `interactivesManifest` (CloudFront) | `lesson.steps[]` JSON (zod validated, UZ/RU matn) |
| `fromManagerToInteractive` / `fromInteractiveToManager` portlari | React props + `onAnswer` callback + server POST |
| `CheckCorrectness` → `MarkCorrect`/`MarkIncorrect` | `POST /me/courses/.../interactive/complete` → `AiCourseGrading` |
| `interactivesManifest` kaliti (`assetName`) | `step.id` (barqaror `externalId`) |
| `universeCommit` / buildId | `contentVersion` + migration/journal |

**Trust boundary (o'zgarmas qoida):** `correctAnswer`, `explanation`, `solutionSteps` **hech qachon public payload'ga kirmaydi**; `toPublicCourseLesson` yoki ekvivalent funksiya bilan olib tashlanadi; scoring serverda, coin bir marta, idempotent.

## 3. Bosqichma-bosqich reja (tartib)

### Bosqich 0 — Chegarani ajratish (30 daqiqa)
- `public/_next/`, `public/brilliant/polygons/` (Brilliant runtime/manager/CSS/widget bundle'lari) va `docs/brilliant-api/` ni **tadqiqot arxivida** qoldirish; ilova bundle'iga kiritmaslik.
- `#/brilliant/polygons` demo yo'lini o'zbek kursi bilan almashtirish yoki demo uchun alohida flag ostida qoldirish.
- **Qabul mezoni:** `npm run build` da Brilliant `compiledJs`/manager chunk'lari `dist/` ga tushmaydi (faqat bizning `public/brilliant/sounds` va `.riv` qoladi).

### Bosqich 1 — Yagona widget sxemasini (SSOT) belgilash (yarim kun)
- `shared/interactive-widgets.ts` yangilash: `WidgetStepSchema` (discriminated union), `InteractiveLessonSpecSchema`, `toPublicWidgetSteps()` (javob/izohni strip qilish), `gradeWidgetSteps()` (sof funksiya).
- Step turlari (bizning 36 ta `InteractiveStepSpec` bilan mos):
  `choice_cards`, `truth_toggle`, `order_slots`, `blank_fill`, `slider_lab`, `number_line`, `grid_toggle`, `pair_match`, `balance_scale`, `equation_builder`, `probability_sim`, `code_blocks`, `graph_nodes`, `logic_circuit` + matn/rasm/video/konsept bloklari.
- Har bir step uchun: `id`, `kind`, `promptUz/Ru`, `config`, `correctAnswer` (faqat server), `explanationUz/Ru` (faqat reveal'dan keyin).
- **Qabul mezoni:** zod validatsiyasi + unit test: public payload'da `correctAnswer`/`explanation` yo'q; grading barcha turlarda deterministik.

### Bosqich 2 — Backend: widget step'larini DB va API ga ulash (1 kun)
- `server/schema.ts`: `course_interactive_payloads.payload` tipini yangi `InteractiveLessonSpec` ga kengaytirish (yoki alohida `course_widget_steps` jadvali + generated migration `0086_*`).
- `server/modules/courses/interactive-lessons.repository.ts`: `gradeWidgetSteps` bilan baholash; `course_interactive_completions` idempotent yozuvi va coin CTE'sini saqlab qolish.
- `courses.router.ts`: `GET .../interactive` (public step payload) va `POST .../interactive/complete` (answers + clientToken) contract'ini yangilash; eski `AiCoursePractice` formati bilan orqali moslik (yoki bir martalik migratsiya).
- **Qabul mezoni:** `tsconfig.server.json` ✅, 10+ unit/API test (noto'g'ri javob, incomplete, replay idempotency, coin bir marta).

### Bosqich 3 — Frontend: `BrilliantInteractiveEngine` ni Course Runner'ga bog'lash (1–2 kun)
- `src/features/courses/components/InteractiveLessonRunner.tsx` ni yangilash:
  - har bir step uchun `BrilliantInteractiveEngine` ichidagi mos widget komponentini render qilish (36 tur);
  - step yakunida javobni yig'ib, `POST .../interactive/complete` ga yuborish;
  - `BrilliantPracticeHeader` (X | yashil progress | ⚡) + `BrilliantPracticeFeedbackDock` (To'g'ri/Xato + `+coin` + «Nima uchun?» + «Davom etish»);
  - `playSound('correct'|'incorrect')`, Rive endstate (oxirgi stepda), keyingi darsga o'tish.
- `CourseLessonPage.tsx` dagi `interactiveRef` ulanishini saqlash; yangi lazy route kerak emas.
- **Qabul mezoni:** 390px mobil + desktop kenglikda barcha 4 widget turi ishlaydi; tarmoq javobi kelmaguncha «Tekshirish» disabled; replay'da coin qo'shilmaydi.

### Bosqich 4 — Mentor kontent quvuri (1 kun)
- `content-banks/_template/interactive-lesson.sample.json` + `scripts/interactive-lesson.ts` (validate/export).
- Validator: `step.id` takrorlanmasligi, UZ/RU juftligi, `correctAnswer` variant/konfiguratsiya ichida, `explanationUz/Ru` juftligi, subject slug qoidasi.
- Admin bulk import yoki seed orqali DB ga yuklash.
- **Qabul mezoni:** `npx tsx scripts/interactive-lesson.ts validate ...` ✅; 1 ta o'zbek darsi 3+ widget turi bilan DB dan o'qilib ilovada ishlaydi.

### Bosqich 5 — Kurs xaritasi va rejimlar integratsiyasi (yarim kun)
- `/rejimlar` dagi «Geometriya 1:1» kartasini o'zbek interaktiv kursiga yo'naltirish (`#/kurslar/suniy-intellekt-asoslari`).
- `BrilliantCourseMap` bilan bob/dars progressini bog'lash (`course_lesson_progress.completedAt`).
- **Qabul mezoni:** rejimlar → kurs → dars → widget → tekshirish → coin → keyingi dars to'liq zanjir ishlaydi.

### Bosqich 6 — Tozalash va QA (yarim kun)
- Eksperimental fayllarni olib tashlash: `public/brilliant/polygons/manager-test.html`, ishlatilmaydigan `BrilliantWidgetFrame.tsx`, ortiqcha `public/brilliant/polygons/_next/` nusxasi.
- `npx vitest run`, `npx tsc -p tsconfig.json --noEmit`, `npx tsc -p tsconfig.server.json --noEmit`, `npm run build`, mobil kenglikda qo'lda tekshiruv.
- **Qabul mezoni:** barcha tekshiruvlar yashil; `ReturningUserFlow.tsx:260` dagi mavjud TS xato alohida hal qilinadi (bu rejaning qismi emas).

## 4. Muddat va ustuvorlik

| Bosqich | Taxminiy vaqt | Birinchi navbatdami? |
| --- | --- | --- |
| 0 + 1 | 0.5–1 kun | ✅ Ha |
| 2 | 1 kun | ✅ Ha |
| 3 | 1–2 kun | ✅ Ha (eng ko'p qiymat) |
| 4 | 1 kun | ✅ Ha (mentorlar uchun) |
| 5 | 0.5 kun | Keyingi |
| 6 | 0.5 kun | Yakunda |

**Jami: ~4–6 ish kuni** bitta ishlab chiquvchi uchun. Eng tez natija: **Bosqich 1 → 2 → 3** tugagach, o'zbekcha 1 dars 1:1 Brilliant tajribasi bilan (lekin o'z kodi va o'z kontenti bilan) ishlay boshlaydi.

## 5. Asosiy xatarlar va himoya

- **Litsenziya:** `docs/brilliant-api/` va `public/_next/` tadqiqot arxivi sifatida qoladi; mahsulot kodi ulardan import qilmaydi.
- **Server ishonch chegarasi:** public question payload'da javob yo'q; `clientToken` + UNIQUE `(user, lesson)` replay xavfsizligi.
- **AGENTS.md invariantlari:** `shared/subjects.ts` SSOT, `src/shared` features import qilmaydi, design tokenlar, UZ/RU tarjima, `PageHeader` root-level & no-shaffof, bottom-nav allowlist (4 tab), lazy route registration.
- **Ma'lumot hajmi:** bitta dars JSON'i kichik (~5–20 KB); eager full-bank DB read yo'q.
