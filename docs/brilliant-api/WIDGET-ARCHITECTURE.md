# O'zbekcha "Brilliant-tipdagi" mahsulot uchun widget/savol arxitekturasi

Maqsad: Brilliant ma'lumotlarining **tuzilmasi va mexanikasini** o'rganib, O'zbekiston bozori uchun o'zbek mentorlari yozadigan mustaqil darslik/savol tizimini qurish. Bu hujjat faqat **sxema va dizayn qarorlari**ni o'z ichiga oladi; unda Brilliantning savol matni, yechimlari yoki kompilyatsiya qilingan widget kodi yo'q.

## 1. O'rganilgan tuzilma (1 kurs kesimida)

```text
Course (slug, title, description, lessonCount, exerciseCount)
 └─ Chapter / gameboardV2.levels[] (slug, name, displayNumber, descriptionBullet1/2, contentAccessStatus)
     └─ Lesson node (lessonSlug, nodeKey, contentUrl, __typename)
         ├─ lessonContent.pages[] → components[]
         │   ├─ LessonText        (matn/paragraf)
         │   ├─ LessonImage       (rasm)
         │   ├─ LessonVideo       (video)
         │   ├─ LessonConceptBox  (qoida/izoh bloki)
         │   ├─ LessonInteractive (interaktiv vizual)
         │   ├─ LessonChoice      (sahna ichi tanlov)
         │   └─ LessonProblem     (asosiy savol + yechim)
         ├─ checkPracticeSet      (bob/dars mashq to'plami, 4 ta darsda bor)
         └─ widget bundle (CDN JSON)
             ├─ interactivesManifest: { <assetName>: { toolkit, data.moduleName } }
             ├─ compiledJs        (widget mantig'i, izolyatsiya qilingan muhitda ishlaydi)
             ├─ universeCommit / universeState / packageUniverseHash
```

**Statistika (How AI Works, 31 dars):**

| O'lchov | Qiymat |
| --- | --- |
| Komponentlar | `LessonText: 455`, `LessonInteractive: 170`, `LessonChoice: 94`, `LessonProblem: 79`, `LessonImage: 48`, `LessonConceptBox: 13`, `LessonVideo: 1` |
| Savol turlari | `inline_choice: 94`, `multiple_choice: 63`, `interactive: 18`, `word_bank: 10` (jami 185) |
| Savol manbasi | `lesson_problem: 79`, `inline_choice: 94`, `check_practice: 12` |
| Qiyinlik | `BASIC: 70`, `HARD: 9`, belgilanmagan: 106 |
| MC variantlar soni | 2 ta: 11, 3 ta: 32, 4 ta: 20 |
| Widget moduli | 336 ta (`ElmConfigElmToolkit`); jami 35 ta bundle, 28.2 MB |

**Asosiy dizayn xulosasi:** dars "bitta savol" emas, balki **qisqa matn + vizual interaktiv + tanlov / muammo + darhol fikr-mulohaza** ketma-ketligidan iborat. Har bir `LessonProblem` o'z widget'iga `assetName` orqali bog'lanadi; javob tekshiruvi clientda emas, widget porti orqali (bizning tizimda **server-authoritative** bo'lishi shart).

## 2. O'z mahsulotimiz uchun toza sxema (tavsiya)

Brilliantninig `Lesson*` tiplaridan **faqat g'oyani** olib, KIVVI ning mavjud `content-banks` formatiga mos keladigan o'z modelimiz:

```ts
// O'zbek kontenti: subjectId → topics(boblar) → items(savollar)
// Har bir matn UZ va RU da (AGENTS.md talabi), variant kalitlari A1..A4

type WidgetKind =
  | 'multiple_choice'   // 2–4 variant, bitta to'g'ri
  | 'inline_choice'     // dars matni ichidagi tezkor tanlov
  | 'word_bank'         // so'zlardan jumla/tenglama yig'ish
  | 'interactive'       // vizual manipulyatsiya (slider, drag, chizish)
  | 'numeric_input'     // sonli javob

interface MentorQuestion {
  externalId: string            // barqaror ID: ai_ch1_lesson1_001
  topicExternalId: string       // bob
  lessonSlug: string
  orderInLesson: number
  kind: WidgetKind
  difficulty: 'easy' | 'medium' | 'hard'
  mentorId: string              // muallif / mentor
  questionUz: string
  questionRu: string
  optionsUz?: Record<string, string>   // A1..A4
  optionsRu?: Record<string, string>
  correctAnswer?: string               // serverda saqlanadi, public payloadga kirmaydi
  interactiveConfig?: {               // faqat o'zimiz yozgan JSON, begona JS bundle emas
    renderer: string                  // mas. 'number-line' | 'balance-scale'
    paramsUz: Record<string, unknown>
    paramsRu: Record<string, unknown>
  }
  explanationUz: string
  explanationRu: string
  solutionStepsUz?: string[]
  solutionStepsRu?: string[]
  image?: string | null               // R2/CDN, o'z rasmlarimiz
}
```

**Muhim farqlar (bizning tizimda):**
- `correctAnswer` va izohlar **public question payload'ga kirmaydi** (AGENTS.md); scoring server-authoritative va idempotent.
- Widget mantig'i **o'zimizning React komponentlarimiz** bo'ladi; begona `compiledJs` ni ilovaga qo'shmaymiz.
- Barcha yangi matnlar **UZ + RU** da, dizayn tokenlari va `Button` primitive'lari orqali.
- `subjects.ts` — subject SSOT, yangi fan qo'shish `shared/subjects.ts` + `src/shared/config/subjects.tsx` orqali.

## 3. Mentor ish jarayoni (tavsiya etilgan pipeline)

1. **Darslik yozish:** mentor `LessonText / ConceptBox / Image / Interactive / Choice / Problem` bloklaridan tuzilgan UZ+RU JSON yozadi.
2. **Validatsiya:** `npx tsx scripts/content-bank.ts validate <bank.json>` (mavjud validator: topic/ID takrorlanmasligi, UZ/RU variant kalitlari, `correctAnswer` mavjudligi).
3. **Widget tanlash:** savol turiga mos o'z renderer'ini belgilaydi (`multiple_choice`, `word_bank`, `interactive`...).
4. **Import:** `scripts/content-bank.ts export` → `/api/admin/questions/bulk-import` (admin, idempotent).
5. **Sinalish:** mobil kenglikda dars oqimi, fikr-mulohaza, progress va coin hisoblashi tekshiriladi.

## 4. Nimalarni qayta ishlatish, nimalarni yozish kerak

| Qayta ishlatish mumkin (tuzilma/funksiya) | Yangidan yozish kerak (o'z kontenti/kodi) |
| --- | --- |
| Kurs → bob → dars → blok → savol ierarxiyasi | Barcha dars matnlari, savollar, variantlar, yechimlar (o'zbek mentorlari) |
| 7 ta blok turi va 4–5 ta savol turi | Widget renderer komponentlari (React + design tokenlar) |
| "Darhol fikr-mulohaza + izoh + keyingi qadam" oqimi | Server-side scoring, coin/XP, progress, metering |
| Qiyinlik darajalari va mashq to'plami g'oyasi | Rasm/video/audio aktivlari, tarjima, mentor attribution |
| Content-bank validator va admin bulk import | O'zbek fanlari bo'yicha `subjects.ts` konfiguratsiyasi |

## 5. Chegara

`docs/brilliant-api/` — **faqat lokal tadqiqot arxivi**: unda Brilliantning xom savollari va widget bundle'lari bor. Ular `src/`, `public/` yoki `dist/` ga kiritilmasligi, ilova bundle'ida ishlatilmasligi shart. O'zbek mahsulotiga faqat o'zingiz va mentorlaringiz yaratgan kontent joylashtiriladi.
