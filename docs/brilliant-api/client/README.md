# Brilliant.org public course catalog client

Read-only TypeScript client that fetches the **public** Brilliant.org course catalog (no login). It outputs the catalog as JSON on stdout.

## What it collects (per course)
- `title` — course title
- `slug` — course slug (used in `https://brilliant.org/courses/<slug>/`)
- `url` — public course URL
- `subjects` — subject/category placement(s) derived from Brilliant's public learning-path catalog (`catalogSection` like `MATH` / `CS` / etc., plus the learning-path title and level number). A course can appear in more than one learning path.
- `difficulty` — `null`. Brilliant's public catalog/pages inspected do not expose a difficulty rating field; this client does not guess. (See "Notes / caveats".)
- `description` — public course description (from catalog; falls back to course page data when missing, e.g. archived courses)
- `longDescription` — longer intro text from the course page data when present, else `null`
- `lessonCount` / `exerciseCount` — counts from the course page data when available
- `isNew`, `retiringOn`, `archived` — catalog flags
- `chapters` — chapter/lesson structure from the course page (`gameboardV2` levels): each chapter has `slug`, `name`, `descriptionBullets`, and `lessons` (`slug`, `title`, `contentUrl`, `nodeKey`, `type`)

## Source (how it works)
1. Fetches `https://brilliant.org/courses/` (plain HTTP GET) to read the current Next.js `buildId` from the HTML.
2. Fetches the public catalog via Brilliant's GraphQL endpoint `POST https://brilliant.org/graphql` with the `GetTopicsPage` operation (the same public query the courses page issues). This returns learning paths (subjects) and the course list, including archived courses.
3. For each course slug, fetches the public Next.js course data JSON: `/_next/data/<buildId>/en/courses/<slug>.json?slug=<slug>` to obtain the chapter/lesson structure and full course fields.

All requests are read-only GET/POST reads of public endpoints. No login, no browser automation.

## Setup / run (zero manual config)
The repo includes a `.env` with neutral defaults; the client loads it automatically.

```bash
npm install
npx tsx api_client.ts > catalog.json
```

- JSON result is printed to **stdout** (a single JSON object with `courses` and metadata).
- Progress/warnings go to **stderr**.
- Exit code is non-zero on failure.

### Useful options
```bash
npx tsx api_client.ts --limit 3              # only first N courses (quick check)
npx tsx api_client.ts --slug how-llms-work   # only specific course slug(s), repeatable
npx tsx api_client.ts --concurrency 1        # sequential (default pacing also controlled by BRILLIANT_DELAY_MS)
```

## Output shape (example)
```json
{
  "source": "https://brilliant.org/courses/",
  "fetchedAt": "2026-01-01T00:00:00.000Z",
  "courseCount": 74,
  "courses": [
    {
      "id": "...",
      "title": "How AI Works",
      "slug": "how-llms-work",
      "url": "https://brilliant.org/courses/how-llms-work/",
      "subjects": [{"catalogSection": "CS", "learningPathSlug": "computer-science", "learningPathTitle": "Computer Science", "levelNumber": 1}],
      "difficulty": null,
      "description": "...",
      "longDescription": "...",
      "lessonCount": 31,
      "exerciseCount": 94,
      "isNew": false,
      "retiringOn": null,
      "archived": false,
      "chapters": [{"slug": "chapter-1", "name": "...", "descriptionBullets": ["..."], "lessons": [{"slug": "...", "title": "...", "nodeKey": "...", "contentUrl": "/courses/.../", "type": "GameboardLessonNode"}]}]
    }
  ]
}
```

## Notes / caveats
- **Difficulty:** not exposed in the public data inspected (no `difficulty`/level rating field in the GraphQL catalog or course page data). Reported as `null` rather than guessed.
- **Subjects:** derived from learning-path placement (`catalogSection` + learning path). This reflects Brilliant's own taxonomy; a course may belong to multiple paths.
- **Chapter/lesson structure:** taken from the public `gameboardV2` structure of each course page. Node type is kept (`GameboardLessonNode` etc.) so the structure is faithful to the source.
- **Build ID:** read live from the courses page on each run; if Brilliant changes the Next.js data route shape, the client will error loudly.
- **Coverage:** the client enumerates courses from `GetTopicsPage` (active learning paths + `archivedCourses`). This matched the public `/courses-sitemap.xml` course set (68 URL slugs) plus 6 archived courses present in the catalog but not in the sitemap (74 unique courses total at capture time).

## Permission and limits
- **Permission**: reads publicly accessible pages/endpoints only (`/courses/`, the public GraphQL `GetTopicsPage` query, and public course data JSON under `/_next/data/.../courses/...`). No login, no account. "to confirm before you run it" — confirm your use complies with Brilliant's terms and that you have permission for your intended use.
- **Terms and robots.txt**: `https://brilliant.org/robots.txt` was read (fetched 2026-12-31). It disallows `/account/*`, `/classroom/`, `/profile/*/followers`, `/profile/*/following`, `/testing/*` for all agents (including `*`) and lists a sitemap index; `/courses/`, `/graphql`, and `/_next/data/` are not disallowed. No crawl-delay directive was present. Terms of service link seen on site: `https://brilliant.org/terms-of-use/` (not read/interpreted here). Do not treat this as permission to use the data; read the terms yourself.
- **Pace**: defaults to a 300 ms delay between requests (`BRILLIANT_DELAY_MS` in `.env`) and a 20 s per-request timeout (`BRILLIANT_TIMEOUT_MS`). One run makes 1 (courses page) + 1 (GraphQL catalog) + 1 request per course (74 at capture time) = ~76 requests. There is no hard cap beyond the enumerated catalog; lower pace by raising `BRILLIANT_DELAY_MS`.
- **When it stops**: on HTTP 401/403/429 or other non-2xx it throws an error (fails loudly) and exits non-zero; it does not retry and does not wait for `Retry-After`. (A 429 means slow down / raise `BRILLIANT_DELAY_MS`.)
- **How it presents itself**: sends `User-Agent: api-client/1.0` by default (configurable via `BRILLIANT_USER_AGENT` in `.env`). It is a neutral identifier, not a browser impersonation.
- **What it changes**: nothing — it only reads (GET/POST read queries). No write/mutation requests.
- **Personal data**: returns course catalog metadata (titles, descriptions, slugs, lesson names/URLs, image URLs) — no personal user data. How long to keep any downloaded data is your choice.
