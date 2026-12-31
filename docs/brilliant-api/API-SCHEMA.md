# Brilliant.org — API va ma'lumotlar sxemasi

Manba: `run_id=753b3e80972e` HAR (258 yozuv), GraphQL javoblari, `_next/data` JSON va qayta ishlangan 74 kurslik katalog.

## 1. Arxitektura

Brilliant.org frontend'i **Next.js** (SSR + `apolloState` normallashtirilgan Apollo cache) ustida qurilgan. Brauzer sahifani ochganda quyidagilar sodir bo'ladi:

1. `GET /courses/` → HTML ichida `__NEXT_DATA__` (`props.pageProps.apolloState`, `buildId`) va JS chunk'lar.
2. Client hydration paytida `POST /graphql` → kerakli `operationName` + `variables` + `query` (GraphQL document).
3. Keyingi sahifalarga o'tishda `GET /_next/data/<buildId>/<locale>/<route>.json?...` → serverdan tayyor `pageProps` JSON.
4. Statik resurslar: `cdn.cookielaw.org` consent, `js.stripe.com` (to'lov), `process/experiments/sdk/v2/*` (A/B flaglar), `/process/v2/httpapi`, `/api/axiom/`, `/async-handler/` (telemetriya), `/account/get-data/` (session), Amplitude, Google Tag Manager.

Autentifikatsiya: ochiq katalog uchun **kerak emas** (cookie/token yuborilmaydi). Shaxsiy ma'lumotlar (`percentComplete`, `learningAccess`, `rux`, `nux`, `paywall`) session cookie bilan bog'liq va bu paketga kiritilmagan.

## 2. Endpointlar ro'yxati (HAR asosida)

| Method | Path | Vazifa | Ma'lumot turi |
| --- | --- | --- | --- |
| `GET` | `/courses/` | Katalog sahifasi HTML, `buildId`, `__NEXT_DATA__.props.pageProps.apolloState` | HTML |
| `POST` | `/graphql` | Barcha asosiy domen ma'lumotlari (-query orqali) | JSON |
| `GET` | `/_next/data/<buildId>/en/courses/<slug>.json?slug=<slug>` | Kurs tafsiloti: `courseV2` + `gameboardV2` | JSON |
| `GET` | `/_next/data/<buildId>/en/<page>.json` | Boshqa sahifalar: `courses`, `assessments`, `educators`, `about`, `careers`, `coding-skills`, `welcome`, `login`, `en` | JSON |
| `GET` | `/courses-sitemap.xml` | 68 ta faol kurs URLi (`lastmod`, `changefreq`) | XML |
| `GET` | `/robots.txt` | Crawler qoidalari va sitemap indeksi | Text |
| `GET` | `/process/experiments/sdk/v2/flags`, `.../vardata` | Eksperiment/A/B flaglar (17 + 4 marta) | JSON |
| `POST` | `/async-handler/` | Fon telemetriya/hodisalar | JSON |
| `POST` | `/process/v2/httpapi`, `/api/axiom/` | Telemetriya/log yuborish | JSON |
| `GET` | `/account/get-data/` | Foydalanuvchi sessiyasi ma'lumoti (ochiq so'rovda ham chaqiriladi) | JSON |
| `GET` | `/sounds/*.mp3` | UI ovoz effektlari (27 ta fayl: `correct`, `incorrect`, `hint`, `xp-tally`, ...) | Audio |
| `GET` | `/_next/static/chunks/*.js`, `*.css`, `/_next/static/media/*.woff2` | Next.js bundle, stillar, shriftlar | Static |

## 3. GraphQL operatsiyalari

`POST https://brilliant.org/graphql`, `Content-Type: application/json`, body:

```json
{
  "operationName": "GetTopicsPage",
  "variables": { "includeArchivedCourses": true, "includePlans": false },
  "query": "query GetTopicsPage($includeArchivedCourses: Boolean!, $includePlans: Boolean!) { ... }"
}
```

HAR da kuzatilgan 4 ta operatsiya:

| operationName | variables | `data` kalitlari |
| --- | --- | --- |
| `GetCommonData` | `{}` | `contentLocale`, `uiStringCatalogRef`, `analytics`, `session`, `contentMetering`, `learningAccess`, `tutorPreferences`, `__typename` |
| `GetBanner` | `{ "route": "/courses/" }` | `banner` |
| **`GetTopicsPage`** | `{ "includeArchivedCourses": true, "includePlans": false }` | `rux`, `nux`, `__typename`, `learningPaths`, `learningPathCatalogSections`, `archivedCourses` |
| `GetPaywall` | `{ "context": null, "location": { "countryCode": "UZ", "postalCode": "98101" }, "route": "/subscribe/" }` | `session`, `paywall`, `analytics`, `banner` |

`GetTopicsPage` to'liq query matni `client/api_client.ts` ichidagi `TOPICS_QUERY` konstantasida (2789 belgi; asl sahifa yuborgan fragmentlar: `TopicsRuxAndNuxHandler`, `TestPrepPlans`, `TopicsCourseListJsonLd`, `TopicsYourLearningPaths`, `TopicsAllLearningPaths`, `TopicsArchivedCourses`, `TopicsPathCard`, `TopicsCourseRow`).

### `GetTopicsPage.data` tuzilmasi

```text
data
├─ learningPathCatalogSections: string[]   // ["YOUNGEST_LEARNERS","MATH","PROGRAMMING_CS","DATA_SCIENCE","TEST_PREP","OTHER"]
├─ learningPaths: LearningPath[]           // 13 ta
│   ├─ __typename: "LearningPath"
│   ├─ id: string                          // mas. "R7ZxQLlAeLb0v7vb88ATmTeZz"
│   ├─ slug: string                        // "foundational-math"
│   ├─ title: string                       // "Math Foundations"
│   ├─ description: string
│   ├─ catalogSection: string | null       // "MATH" | "PROGRAMMING_CS" | "DATA_SCIENCE" | ...
│   ├─ defaultOrder: number | null
│   ├─ gradeLevel: string | null
│   ├─ imageUrl: string                    // https://ds055uzetaobb.cloudfront.net/...
│   ├─ versionName: string                 // "v28"
│   ├─ isPinned: boolean
│   └─ levels: Array<{
│        __typename: "LearningPathLevel",
│        number: number,
│        courses: Array<{
│          __typename: "Course",
│          id: string,                      // mas. "LdY7dLzGLduomiEq8"
│          slug: string,                    // "math-fundamentals"
│          title: string,                   // "Fractions"
│          description: string | null,
│          imageUrl: string | null,
│          percentComplete: number,         // sessiyaga bog'liq (0)
│          isNew: boolean | null,
│          retiringOn: string | null
│        }>
│      }>
├─ archivedCourses: Course[]               // 6 ta (faqat includeArchivedCourses: true da)
├─ rux / nux                               // foydalanuvchiga qaratilgan UI/paywall obyektlari
└─ __typename: "Queries"
```

Namuna: `data/sample-topics-graphql.json`.

## 4. Kurs tafsiloti: `/_next/data/<buildId>/en/courses/<slug>.json`

Javob tuzilmasi:

```text
{
  "__N_SSP": true,
  "pageProps": {
    "apolloState": { "Course:<id>": {...}, "ROOT_QUERY": {...}, ... },  // Apollo normallashtirilgan cache
    "pageProps": {
      "data": {
        "courseV2": {
          __typename: "CourseV2",
          id, slug, title, description, introText,
          imageUrl, lessonCount, exerciseCount,
          premiumOnly, desktopOnly, isNew, retiringOn,
          percentComplete, previouslyEnrolled,
          prereqAndNextStepNotes, prerequisites, nextSteps,
          conceptsInclude, collaborators, learningPathContext,
          versionName, versionStateName,
          gameboardV2: {
            __typename: "GameboardV2",
            currentNodeKey: string | null,
            personalizedPractice: ...,
            levels: [ GameboardLevel, ... ]
          }
        }
      }
    }
  }
}
```

### `gameboardV2.levels[]` (bob)

| Maydon | Turi | Izoh |
| --- | --- | --- |
| `__typename` | string | `"GameboardLevel"` |
| `slug` | string \| null | mas. `"chapter-1"` |
| `name` | string \| null | bob nomi |
| `displayNumber` | number | tartib raqami |
| `descriptionBullet1`, `descriptionBullet2` | string \| null | bob tavsifi bandlari |
| `contentAccessStatus` | string | ochiq/yopiq holat |
| `hideNameAndDescription` | boolean | UI flag |
| `insertion` | object \| null | A/B joylashtirish |
| `percentComplete` | number | foydalanuvchi progressi |
| `nodesV2` | `GameboardNode[]` | darslar va tekshiruv tugunlari |

### `nodesV2[]` (dars tuguni)

Kuzatilgan `__typename` turlari (`data/catalog.json` bo'yicha):

- `GameboardLessonNode` — asosiy dars
- `GameboardLevelCheckNode` — bob yakuni tekshiruvi
- `GameboardLevelReviewNode` — takrorlash
- `GameboardComingSoonNode` — hali chiqmagan dars

`GameboardLessonNode` maydonlari (xom namuna):

```json
{
  "__typename": "GameboardLessonNode",
  "lessonSlug": "intro-to-language-models",
  "nodeKey": "intro-to-language-models",
  "title": "Intro to Language Models",
  "contentUrl": "/courses/how-llms-work/chapter-1/intro-to-language-models/",
  "hasOverviewVideo": false,
  "isMeterLocked": false,
  "isPremiumLocked": false,
  "redoState": "UNAVAILABLE",
  "lessonNodeAction": "LOGGED_OUT",
  "lessonNodeStatus": "NOT_STARTED",
  "lessonVersionName": null,
  "nextPracticeSlug": "intro-to-language-models-1",
  "gatingLevelCheck": null
}
```

Namuna: `data/sample-course-detail.json` (to'liq 66 KB xom javob).

## 5. Normallashtirilgan klient sxemasi (`data/catalog.json`)

Klient yuqoridagi ikki manbani birlashtirib quyidagi yassi, tiparlangan shaklga keltiradi:

```ts
interface CatalogResult {
  source: string;        // "https://brilliant.org/courses/"
  fetchedAt: string;     // ISO timestamp
  courseCount: number;   // 74
  courses: Course[];
  notes: string[];
}
interface Course {
  id: string | null;
  title: string | null;
  slug: string;          // URL slug
  url: string;           // https://brilliant.org/courses/<slug>/
  subjects: SubjectPlacement[]; // { catalogSection, learningPathSlug, learningPathTitle, levelNumber }
  difficulty: null;      // ochiq ma'lumotda yo'q
  description: string | null;
  longDescription: string | null; // introText
  lessonCount: number | null;
  exerciseCount: number | null;
  isNew: boolean | null;
  retiringOn: string | null;
  archived: boolean;
  chapters: Chapter[];   // { slug, name, descriptionBullets, lessons: LessonNode[] }
}
interface LessonNode {
  type: string;          // __typename
  nodeKey: string | null;
  slug: string | null;   // lessonSlug
  title: string | null;
  contentUrl: string | null;
}
```

Bir kurs bir nechta `learningPath` da qatnashishi mumkin (`subjects` massivi shuning uchun). `archivedCourses` dagi 6 ta kurs `archived: true` va `subjects: []` bilan qayd etilgan.

## 6. Ishlash tartibi (klient algoritmi)

1. `GET /courses/` → regex `/"buildId":"([^"]+)"/` bilan joriy `buildId` (namunada `R0LnSLzvNx8whNTBWxSTS`).
2. `POST /graphql` (`GetTopicsPage`, `includeArchivedCourses: true`, `includePlans: false`) → `learningPaths[].levels[].courses[]` + `archivedCourses[]`, `slug` bo'yicha deduplikatsiya.
3. Har bir kurs uchun `GET /_next/data/<buildId>/en/courses/<slug>.json?slug=<slug>` (`x-nextjs-data: 1`) → `courseV2` va `gameboardV2` dan bob/darslar.
4. Normalizatsiya va `stdout` ga bitta JSON. Xatoda ma'lumot yo'qotilmasdan `catalog-only` fallback ishlatiladi.

**Tezlik:** 1 + 1 + 74 = ~76 so'rov, 300 ms kechikish bilan ~25–35 s.

## 7. Statistika (2026-12-31 holati)

| Ko'rsatkich | Qiymat |
| --- | --- |
| O'quv yo'llari (`learningPaths`) | 13 |
| `catalogSection` turlari | `DATA_SCIENCE`, `MATH`, `PROGRAMMING_CS` (kurslarda); jami 6 bo'lim e'lon qilingan |
| Noyob kurslar | 74 (68 faol + 6 arxiv) |
| Jami boblar (`chapters`) | 625 |
| Jami dars/tugunlar (`lessons`) | 3241 |
| `difficulty` maydoni | barchasida `null` (ochiq API ta'minlamaydi) |
| `buildId` | `R0LnSLzvNx8whNTBWxSTS` (deploy bilan o'zgaradi) |
