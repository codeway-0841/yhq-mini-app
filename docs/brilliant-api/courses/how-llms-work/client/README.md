# Brilliant "How AI Works" — Read-Only TypeScript Client

A strict TypeScript, class-based, ESM client (`BrilliantClient`) that fetches all **31 lessons across 7 chapters** of Brilliant's *How AI Works* course (`https://brilliant.org/courses/how-llms-work/`), including:

- Full lesson content (`lessonContent.pages[]` and `glossary`: text, images, interactive embeds, concept boxes, videos, problems, inline choices).
- Question text, answer options, per-option feedback, correct answers (verified locally where discrete answers exist), and solution steps / explanation text.
- The raw widget JSON payload (`interactivesManifest`) from each lesson's and practice set's CloudFront bundle JSON, plus practice set metadata (`checkPracticeSet`).

It uses **HTTP `GET` requests only**, native Node `fetch` (no `dotenv` dependency), and local offline `jsdom` evaluation of Brilliant's public Elm widget bundles to read options and check candidate answers **without ever submitting answers, progress, or analytics to Brilliant**.

> **Important legal/permission notice:** Brilliant's Terms of Use (`https://brilliant.org/terms-of-use/`, read 2026-12-31) expressly prohibit automated scraping/extraction and reproduction of content without express prior written permission. This project does **not** assert that Brilliant's terms permit scraping. Run it only if you have Brilliant's permission and authorization for your account. See [Permission and limits](#permission-and-limits).

---

## Files

| File | Purpose |
|---|---|
| `api_client.ts` | Exports strict interfaces, `loadDotEnv`, and `BrilliantClient`. Running it directly (`npx tsx api_client.ts`) fetches the course and prints JSON to stdout. |
| `package.json` | `"type": "module"`, scripts (`start`, `typecheck`), runtime dep `jsdom`, dev deps `tsx`, `typescript`, `@types/node`, `@types/jsdom`. |
| `tsconfig.json` | Strict TypeScript config (`strict: true`, `noImplicitAny: true`, `module`/`moduleResolution: NodeNext`). |
| `.env` | Your local credentials (gitignored). **Never commit or share it.** |
| `.env.example` | Template with the exact same 3 `BRILLIANT_*` keys and non-secret placeholder values. |
| `.gitignore` | Ignores `.env` and `node_modules/`. |
| `README.md` | This document. |

---

## Credentials and `.env`

Credentials live **only** in `.env` next to `api_client.ts`, prefixed with `BRILLIANT_`:

- `BRILLIANT_SESSION_COOKIE` — value of the `sessionid` cookie for `brilliant.org`.
- `BRILLIANT_CSRF_TOKEN` — value of the `csrftoken` cookie for `brilliant.org`.
- `BRILLIANT_CF_CLEARANCE` — value of the `cf_clearance` cookie for `brilliant.org` (Cloudflare clearance bound to your browser/IP; usually required for direct HTTP requests to succeed).

How to obtain them from your own browser: log in to `https://brilliant.org`, open DevTools -> **Application** -> **Cookies** -> `https://brilliant.org`, and copy the values of `sessionid`, `csrftoken`, and `cf_clearance` into `.env` in the project directory. Then copy `.env.example` if starting fresh:

```sh
cp .env.example .env   # then edit .env with real values
```

Notes:

- Keep `.env` out of git (`.gitignore` already contains `.env`).
- If your `.env` ever contains placeholder strings such as `hidden_...` or `credential-not-kept` instead of real cookie values, replace them before running. You can check with:
  `grep -cE 'hidden_|credential-not-kept' .env` (should print `0`).
- `loadDotEnv(path)` is ~20 lines of plain `fs.readFileSync` parsing and is called automatically by the CLI entry point on `path.join(scriptDir, ".env")`. It never overrides variables already set in `process.env` and never prints values.

---

## Install, run, and typecheck

Requires Node.js 20+ (uses global `fetch` and `AbortSignal.timeout`).

```sh
npm install
npm run typecheck
npx tsx api_client.ts
# or: npm start
```

- **stdout:** JSON only — one `CourseResult` object printed once at the end on success (`JSON.stringify(result, null, 2)`). Nothing is written to stdout before success, so `npx tsx api_client.ts > out.json` produces a single clean JSON document. (On Windows PowerShell 5.1, prefer `cmd /c "npx tsx api_client.ts > out.json"` or Node `child_process` with UTF-8 encoding so PowerShell doesn't re-encode UTF-8 to UTF-16LE.)
- **stderr:** progress lines (`Fetching lesson ...`), warnings (e.g., a non-fatal bundle fetch failure or 429 backoff), and fatal error messages.
- **Exit code:** `0` on success, `1` on failure (missing credentials, 401/403, exhausted 429 retries, parse failure, unexpected redirect host, network error, etc.).

On a normal full run the client makes **67 sequential HTTP GETs**:
1 course overview HTML + 31 lesson HTML pages + 31 lesson CloudFront widget JSON bundles + 4 practice CloudFront widget JSON bundles (practice bundles only exist for the 4 lessons that have practice sets). With the default 1-second pacing and local offline checking, a full run takes roughly **2.5–4 minutes**.

---

## Using `BrilliantClient` as a library

Importing `api_client.ts` does **not** run the CLI `main()` (it is guarded by an `import.meta.url` vs `process.argv[1]` path check).

```ts
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BrilliantClient, loadDotEnv, type CourseResult } from "./api_client.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
loadDotEnv(path.join(here, ".env"));

const client = new BrilliantClient({
  requestDelayMs: 1500, // optional: min ms between HTTP request start times (default 1000)
  onProgress: (msg) => process.stderr.write(msg + "\n"), // default writes to stderr
});

const result: CourseResult = await client.getAllLessons();
// Or fetch in two stages:
// const chapters = await client.getCourseChapters();
```

Constructor options (`BrilliantClientOptions`):

| Option | Type | Default | Meaning |
|---|---|---|---|
| `sessionCookie` | `string` | `process.env.BRILLIANT_SESSION_COOKIE` | `sessionid` cookie value |
| `csrfToken` | `string` | `process.env.BRILLIANT_CSRF_TOKEN` | `csrftoken` cookie value |
| `cfClearance` | `string` | `process.env.BRILLIANT_CF_CLEARANCE` | `cf_clearance` cookie value (optional in class, usually needed in practice) |
| `requestDelayMs` | `number` | `DEFAULT_REQUEST_DELAY_MS` (1000) | Min ms between HTTP request start times |
| `onProgress` | `(msg: string) => void` | writes to `process.stderr` | Progress / warning sink |

`BRILLIANT_REQUEST_DELAY_MS` environment variable is also honored when `requestDelayMs` is not passed.

---

## Endpoints and data flow (all read-only GETs)

1. **Course overview HTML** — `GET https://brilliant.org/courses/how-llms-work/`
   - Parses `<script id="__NEXT_DATA__">` and finds `levels` (7 chapters).
   - Each level gives `slug`, `name` (chapter title), `contentAccessStatus`, and `nodesV2[]` (`lessonSlug`, `title`, `contentUrl`, `isMeterLocked`, `isPremiumLocked`, `lessonVersionName`).
   - Using `contentUrl` from `nodesV2` avoids guessing chapter URL slugs (chapters 1–2 use `chapter-1`, `chapter-2` while chapters 3–7 use named slugs like `neural-networks`, `image-models`, etc.).
2. **Lesson page HTML** — `GET <node.contentUrl>` (redirects followed manually up to 5 hops, cookies attached only on `brilliant.org` hosts).
   - Parses `__NEXT_DATA__` -> `pageProps` (`lesson` and `lessonContent`).
   - Reads `lesson.lessonContent` (pages, components, glossary) and `lesson.checkPracticeSet` (nullable; non-null on 4 lessons).
   - Reads `lesson.assetBundleUrl` (signed CloudFront JSON URL for lesson widgets) and `checkPracticeSet.cdnUrl` (signed CloudFront JSON URL for practice widgets, when present).
3. **CloudFront widget bundle JSON** — `GET <assetBundleUrl>` and `GET <cdnUrl>`
   - Fetched **without cookies** (`authenticated: false`); only `User-Agent` and `Accept` headers are sent.
   - Returns JSON containing `interactivesManifest` (asset name -> `{ toolkit, data: { moduleName, ... } }`, plus other metadata) and `compiledJs` (bundled Elm JS registering modules on `window.Elm`).
   - **Output redaction / size control:** `compiledJs` (~1 MB per lesson, ~40 MB total) is evaluated locally for extraction but **not** embedded in stdout. `interactivesManifest` IS included verbatim per lesson under `widgets.interactivesManifest` and `widgets.practiceInteractivesManifest`. Signed URL query strings (`Signature`, `Expires`, `Key-Pair-Id`) are stripped from URLs emitted in JSON (`widgets.assetBundleUrlBase`, `checkPracticeSet.cdnUrlBase`), so no temporary download credentials appear in stdout. Re-running the client always fetches fresh signed URLs from the lesson pages.

### Why GraphQL is not called

Brilliant's web frontend also talks to `https://brilliant.org/graphql`, including persisted queries and mutations such as `TrackCloudfrontRequest`. This client **never** calls `/graphql` and never replays mutations: public HTML `__NEXT_DATA__` plus the CloudFront JSON bundles already expose the complete curriculum, lesson content, explanations, practice sets, and widget manifests over plain `GET`.

---

## Output structure

Top-level `CourseResult`:

- `courseSlug` (`"how-llms-work"`), `courseTitle` (`"How AI Works"`), `courseUrl`, `fetchedAt` (ISO timestamp)
- `chapterCount` (7), `lessonCount` (31)
- `chapters`: `[{ chapterIndex, slug, name, lessonCount }]`
- `totals`: aggregate question counts and verification counts
- `lessons`: `LessonResult[]` — **the 31 lesson items**, in curriculum order (chapter 1 lesson 1 through chapter 7 lesson 4)

Each `LessonResult` (item):

| Field | Description |
|---|---|
| `chapterIndex`, `chapterSlug`, `chapterName`, `chapterLessonIndex`, `lessonIndex` | Position in course |
| `lessonSlug`, `title`, `url`, `description`, `versionName`, `versionId` | Lesson metadata |
| `lessonContent` | Full `lessonContent` object from Brilliant (`pages[]` with every component verbatim, `glossary`) |
| `questions` | Normalized array of `LessonQuestion` combining in-lesson problems, inline choices, and check-practice questions (ordered by page, then practice set) |
| `questionCounts` | Per-lesson breakdown (`total`, `lessonProblems`, `inlineChoices`, `practiceQuestions`, `multipleChoice`, `wordBank`, `interactive`) |
| `checkPracticeSet` | `{ id, slug, flavor, versionInfo, context, cdnUrlBase, questionCount }` or `null` |
| `widgets` | `interactivesManifest` (lesson), `practiceInteractivesManifest` (practice or `{}`), `assetBundleUrlBase` (no query string), `universeCommit`, `universeState`, `packageUniverseHash`, `bundleError` (`null` on success) |

Each `LessonQuestion` (`questions[]` entry):

| Field | Description |
|---|---|
| `source` | `"lesson_problem"` (`LessonProblem`), `"inline_choice"` (`LessonChoice`), or `"check_practice"` (`checkPracticeSet.questions[]`) |
| `id`, `name`, `pageNumber`, `difficulty` | Identifiers and location (`pageNumber` is 1-based lesson page matching `#page-N`; `null` for practice-set questions) |
| `kind` | `"multiple_choice"`, `"word_bank"`, `"interactive"`, or `"inline_choice"` |
| `prompt` | Question / prompt text in markdown (for `LessonChoice`, the contiguous non-problem components immediately above it on the same page, including `[Image: ...]` / `[Interactive: ...]` markers) |
| `promptContext` | Practice `questionSubtext`/`description` plus sentence template (`Sentence: ... ___ .`) for word banks, or `null` |
| `promptInteractiveAssets` | Asset names of interactive widgets embedded in or accompanying the prompt |
| `widget` | `{ assetName, moduleName }` for Elm solvable widgets, or `null` for `LessonChoice` |
| `options` | Choice labels / MCQ options / word-bank items; `[]` for open-ended interactive simulations |
| `correctOptionIndices` | 0-based indices into `options` verified correct locally; `[]` when not applicable or not verified |
| `correctAnswers` | Option strings at `correctOptionIndices`; `null` when not applicable / not verified |
| `answerVerifiedLocally` | `true` when correctness was verified through the widget's own local `CheckCorrectness` logic |
| `optionDetails` | Per-option `{ index, label, isCorrect, feedback }` (`feedback` is the widget's `customMessage` or `LessonChoice` `response`) |
| `solutionSteps`, `solutionText` | Explanation step texts (markdown) and joined text (`[]` / `""` only for `LessonChoice` items that have no authored `response` text) |
| `solutionInteractiveAssets` | Asset slugs of interactive widgets referenced in solution explanations |
| `widgetText` | Visible text inside non-choice widgets (helpful context for slider/canvas problems), or `null` |

### Coverage observed on this course (verified run)

| Source | Total | Options present | Correct answer locally verified | Solution / feedback present |
|---|---|---|---|---|
| `lesson_problem` (`LessonProblem`) | 79 | 61 (MCQ) | 61 / 61 MCQ | 79 / 79 `solutionText` (all 18 non-MCQ problems have full authored solutions) |
| `inline_choice` (`LessonChoice`) | 94 | 94 / 94 | N/A (reflective / self-check poll; no `isCorrect` in Brilliant's schema) | 81 / 94 have authored per-option `response`; the other 13 have `response: null` in Brilliant's data |
| `check_practice` (`checkPracticeSet`) | 12 (on lessons 1–4 only) | 12 / 12 | 12 / 12 (2 MCQ + 10 single-slot word-bank) | 12 / 12 `solutionText` |
| **Total** | **185** | — | **73 / 73 discrete-answer graded questions** | — |

Course-specific facts worth knowing:

- **Practice sets exist on only 4 of the 31 lessons** (chapter 1 lessons 1–4, 3 questions each = 12). For lessons 5–31 `checkPracticeSet` is `null` in Brilliant's own `__NEXT_DATA__` even though `isPremiumLocked` and `isMeterLocked` are `false` and all lesson pages return HTTP 200. This is by course design, not a paywall block.
- **18 `LessonProblem` items are non-MCQ interactive simulations** (sliders, drag/sort/canvas experiments, Python code exercises, etc.) with `schema` tags other than discrete choice or with continuous parameters. They do not have a finite list of text answer options, so `options` is `[]` (or bank items if word-bank) and `correctOptionIndices` is `[]`; `prompt`, `widgetText`, `promptInteractiveAssets`, and full authored `solutionSteps`/`solutionText` are included.
- **13 `LessonChoice` items are pure reflective prompts** (e.g., "Okay, Train it!") whose `choices[].response` are all `null` in `__NEXT_DATA__`. Their `prompt` and `options` are still populated; `solutionSteps`/`solutionText` are empty because Brilliant authors no feedback for them.

---

## How options and answers are obtained without submitting anything

1. **Bundles run locally in a locked-down `jsdom` window** (`runScripts: "outside-only"`, `pretendToBeVisual: true`). Inside the sandbox, `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, and `navigator.sendBeacon` are disabled, external resource loading is off, and geometry requests (`GetDomElement` / `GetDomElements` Elm ports) are answered with fixed mock rectangles. Elm analytics messages (`TrackEvent`, etc.) stay in an in-memory array and are **never sent anywhere**.
2. **Module lookup:** asset name -> `interactivesManifest[assetName].data.moduleName` (or `practiceBundleManifest[authoredName]` for practice questions) -> traverse `window.Elm` along `moduleName.split(".")` and call `.init({ flags, node })`.
3. **MCQ options:** read `[data-scene-graph-name="mcq-choice-N"]` elements in sorted index order. Label is visible `textContent` (minus `<style>`/`<script>`) or, for math-rendered options whose `textContent` is empty, the exact LaTeX in `aria-description` with only the trailing position/selection suffix (`(left) (not selected)` etc.) stripped.
4. **MCQ correctness:** mount a **fresh local instance per option**, `.click()` the choice element in that local DOM, wait for `CanCheckCorrectnessChanged(true)`, send `{ tag: "CheckCorrectness" }` over the in-memory Elm port `fromManagerToInteractive`, and read `MarkCorrect` / `MarkIncorrect` / `MarkIncorrectLastTry` / `MarkInvalid` (plus `customMessage` into `feedback`) on `fromInteractiveToManager`. Up to `WIDGET_CONCURRENCY = 4` local instances are checked concurrently per problem; each `jsdom` window is `window.close()`d when the lesson finishes.
5. **Word-bank correctness:** the widget's `UserActionSchemaChanged` port message publishes its `move_tile` JSON schema (`item` enum, `slot` enum). For single-slot word banks (all 10 in this course), a fresh local instance per bank item is given `{ tag: "PerformUserAction", action: JSON.stringify({ tag: "move_tile", item, slot }) }` (Brilliant's local action port message), then `CheckCorrectness`, and the `MarkCorrect`/`MarkIncorrect` reply determines `isCorrect`.
6. **Solutions:**
   - `LessonProblem`: `explanation.content` (`LessonExplanationSteps`) rendered per step to markdown-like text (`LessonText` text, `[Image: alt]`, `[Interactive: asset]`), plus `solutionInteractiveAssets`.
   - Practice `PracticeAuthoredExplanation`: `steps[].text` directly.
   - Practice `PracticeSteppableInteractiveExplanation` (1 question in this course): its `componentAsset.slug` explanation module is mounted locally and the revealed completed sentence is extracted cleanly from the widget paragraph (e.g., `"The body of text used to train an AI model is called a corpus."`).

---

## Permission and limits

- **Permission:** Uses your own session cookies from `.env` to read course content your account can already open in a browser; no separate written permission from Brilliant was obtained or is implied, and you must obtain Brilliant's express prior written permission before running automated collection or reproducing its content.
- **Terms and robots.txt:** Read 2026-12-31 — `https://brilliant.org/robots.txt` (HTTP 200) for `User-agent: *` disallows only `/profile/*/followers`, `/profile/*/following`, `/account/*`, `/classroom/`, `/testing/*` and does not disallow `/courses/`, but `https://brilliant.org/terms-of-use/` (HTTP 200, read 2026-12-31) under `RESTRICTIONS` expressly prohibits "page-scrape", "data mining", "robot", or other automatic means to access, extract, copy, or monitor the Service/Content and states copying/reproducing content is strictly prohibited without express prior written permission (with account termination and legal action possible), so we do NOT claim the terms allow this use.
- **Pace:** All HTTP requests are strictly sequential (no concurrent network requests) with at least `DEFAULT_REQUEST_DELAY_MS = 1000` ms between request start times across course, lesson, and CloudFront bundle GETs (`pace()` in `api_client.ts`), `WIDGET_CONCURRENCY = 4` applies only to offline in-memory jsdom checks, and you can change pacing via `DEFAULT_REQUEST_DELAY_MS` in `api_client.ts`, `new BrilliantClient({ requestDelayMs })`, or `BRILLIANT_REQUEST_DELAY_MS`.
- **When it stops:** HTTP 401 or 403 is never retried and aborts immediately with exit code 1 and no stdout JSON (`BrilliantAuthError`); HTTP 429 honors `Retry-After` (seconds or HTTP date; fallback `5000 * (attempt + 1)` ms when absent) clamped to `[MIN_RETRY_WAIT_MS = 5000, MAX_RETRY_WAIT_MS = 60000]` ms per wait, retrying at most `MAX_429_RETRIES = 3` times per URL before aborting with exit code 1, and it also stops non-zero on missing credentials, non-2xx HTTP errors, >`MAX_REDIRECTS = 5` redirects, redirects off `brilliant.org` for course/lesson pages, 30,000 ms request timeouts, or missing `lessonContent` (login redirect / paywall).
- **How it presents itself:** Sends exact header `User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36` (`USER_AGENT` in `api_client.ts`) on every HTTP request, plus `Accept` and `Accept-Language: en-US,en;q=0.9`, and `Cookie` (`sessionid`, `csrftoken`, optional `cf_clearance`) only on `brilliant.org` hosts.
- **What it changes:** it only reads — it issues HTTP `GET` requests exclusively, never calls GraphQL or `TrackCloudfrontRequest` or answer/progress mutations, never submits answers or writes progress to Brilliant, writes no files to disk itself (only stdout/stderr), and runs widget bundles in a local jsdom sandbox with network APIs disabled.
- **Personal data:** Reads `.env` cookie values solely into memory for the `Cookie` header and never prints them to stdout/stderr or into `README.md`; strips expiring `Signature`/`Expires`/`Key-Pair-Id` query parameters from CloudFront URLs in output; and extracts only course curriculum, lesson content, questions, and widget manifests (it does not fetch or emit account profile details or other users' personal data, though you should still treat stdout as licensed, non-public course material and avoid redistributing it).
