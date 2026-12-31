import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

type JsonMap = Record<string, unknown>;

export interface SubjectPlacement {
  catalogSection: string | null;
  learningPathSlug: string;
  learningPathTitle: string;
  levelNumber: number | null;
}

export interface LessonNode {
  type: string;
  nodeKey: string | null;
  slug: string | null;
  title: string | null;
  contentUrl: string | null;
}

export interface Chapter {
  slug: string | null;
  name: string | null;
  descriptionBullets: string[];
  lessons: LessonNode[];
}

export interface Course {
  id: string | null;
  title: string | null;
  slug: string;
  url: string;
  subjects: SubjectPlacement[];
  difficulty: string | null; // Not exposed by public Brilliant data; kept explicit.
  description: string | null;
  longDescription: string | null;
  lessonCount: number | null;
  exerciseCount: number | null;
  isNew: boolean | null;
  retiringOn: string | null;
  archived: boolean;
  chapters: Chapter[];
}

export interface CatalogResult {
  source: string;
  fetchedAt: string;
  courseCount: number;
  courses: Course[];
  notes: string[];
}

interface CatalogCourse {
  id: string | null;
  slug: string;
  title: string | null;
  description: string | null;
  imageUrl: string | null;
  isNew: boolean | null;
  retiringOn: string | null;
  archived: boolean;
  subjects: SubjectPlacement[];
}

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message?: string }>;
}

interface TopicsPageData {
  learningPathCatalogSections?: string[];
  learningPaths?: Array<{
    id?: string;
    slug?: string;
    title?: string;
    description?: string;
    catalogSection?: string | null;
    defaultOrder?: number | null;
    imageUrl?: string | null;
    gradeLevel?: string | null;
    versionName?: string | null;
    levels?: Array<{
      number?: number | null;
      courses?: Array<{
        id?: string;
        slug?: string;
        title?: string;
        description?: string | null;
        imageUrl?: string | null;
        isNew?: boolean | null;
        retiringOn?: string | null;
      }>;
    }>;
  }>;
  archivedCourses?: Array<{
    id?: string;
    slug?: string;
    title?: string;
    description?: string | null;
    imageUrl?: string | null;
    isNew?: boolean | null;
    retiringOn?: string | null;
  }>;
}

interface CoursePageData {
  pageProps?: {
    pageProps?: {
      data?: {
        courseV2?: {
          id?: string;
          title?: string;
          slug?: string;
          description?: string | null;
          introText?: string | null;
          lessonCount?: number | null;
          exerciseCount?: number | null;
          imageUrl?: string | null;
          premiumOnly?: boolean | null;
          desktopOnly?: boolean | null;
          isNew?: boolean | null;
          retiringOn?: string | null;
          prereqAndNextStepNotes?: string | null;
          conceptsInclude?: unknown[];
          prerequisites?: unknown[];
          nextSteps?: unknown[];
          gameboardV2?: {
            levels?: Array<{
              slug?: string | null;
              name?: string | null;
              descriptionBullet1?: string | null;
              descriptionBullet2?: string | null;
              nodesV2?: Array<{
                __typename?: string;
                lessonSlug?: string | null;
                nodeKey?: string | null;
                title?: string | null;
                contentUrl?: string | null;
              }>;
            }>;
          } | null;
          learningPathContext?: unknown;
        } | null;
      };
    };
  };
}

const DEFAULT_BASE_URL = "https://brilliant.org";
const DEFAULT_USER_AGENT = "api-client/1.0";
const DEFAULT_DELAY_MS = 300;
const DEFAULT_TIMEOUT_MS = 20000;

const TOPICS_QUERY = `query GetTopicsPage($includeArchivedCourses: Boolean!, $includePlans: Boolean!) {
  ...TopicsRuxAndNuxHandler
  ...TestPrepPlans @include(if: $includePlans)
  ...TopicsCourseListJsonLd
  ...TopicsYourLearningPaths
  ...TopicsAllLearningPaths
  ...TopicsArchivedCourses @include(if: $includeArchivedCourses)
  learningPaths {
    __typename
    id
    ...TopicsPathCard
  }
}

fragment TopicsRuxAndNuxHandler on Queries {
  rux {
    ...RuxParts
    __typename
  }
  nux {
    ...NuxParts
    __typename
  }
  __typename
}

fragment RuxParts on Rux {
  ... on RuxQuickReview {
    __typename
    contentType
    contentUrl
    daysInactive
    servedRuxUuid
  }
  ... on RuxPaywallModal {
    __typename
    servedRuxUuid
  }
  ... on RuxMultiStepPaywallModal {
    __typename
    servedRuxUuid
  }
  ... on RuxReactivationSurvey {
    __typename
    contentType
    contentUrl
    servedRuxUuid
    courseTitle
    courseImageUrl
    daysInactive
    discountEligible
  }
  ... on RuxPushToNative {
    __typename
    servedRuxUuid
  }
  ... on RuxFreeStreakSave {
    __typename
    servedRuxUuid
    streakLength
    practiceUrl
  }
  ... on RuxGeneric {
    __typename
    servedRuxUuid
    entryId
    title
    subtitle
    ctaLabel
    ctaUrl
    imageUrl
    riveData {
      fileUrl
      artboard
      viewModelName
      __typename
    }
  }
  __typename
}

fragment NuxParts on Nux {
  __typename
}

fragment TestPrepPlans on Queries {
  kojiTestPreps {
    __typename
    ...TestPrepPlanSummary
  }
  __typename
}

fragment TestPrepPlanSummary on KojiTestPrep {
  slug
  title
  testDate
  archivedTs
  imageUrl
  colorSchemeInt
  clusters {
    id
    readiness
    __typename
  }
  __typename
}

fragment TopicsCourseListJsonLd on Queries {
  learningPaths {
    __typename
    id
    levels {
      __typename
      courses {
        __typename
        id
        description
        slug
        title
      }
    }
  }
  __typename
}

fragment TopicsYourLearningPaths on Queries {
  learningPaths {
    __typename
    id
    isPinned
    defaultOrder
  }
  __typename
}

fragment TopicsAllLearningPaths on Queries {
  learningPathCatalogSections
  learningPaths {
    __typename
    id
    slug
    catalogSection
    defaultOrder
  }
  __typename
}

fragment TopicsArchivedCourses on Queries {
  archivedCourses {
    __typename
    id
    ...TopicsCourseRow
  }
  __typename
}

fragment TopicsCourseRow on Course {
  __typename
  id
  slug
  title
  imageUrl
  percentComplete
  isNew
  retiringOn
}

fragment TopicsPathCard on LearningPath {
  __typename
  id
  slug
  title
  description
  gradeLevel
  imageUrl
  versionName
  isPinned
  catalogSection
  levels {
    number
    courses {
      id
      ...TopicsCourseRow
      __typename
    }
    __typename
  }
}`;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function loadDotEnv(filePath: string): void {
  let content: string;
  try {
    content = readFileSync(filePath, "utf8");
  } catch {
    return; // .env is optional; env vars may be provided by the environment
  }
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    // .env fills in names the environment did not already set.
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function asString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asBoolean(value: unknown): boolean | null {
  return typeof value === "boolean" ? value : null;
}

function errMsg(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

export interface BrilliantClientOptions {
  baseUrl?: string;
  userAgent?: string;
  delayMs?: number;
  timeoutMs?: number;
}

export class BrilliantCatalogClient {
  private readonly baseUrl: string;
  private readonly userAgent: string;
  private readonly delayMs: number;
  private readonly timeoutMs: number;

  constructor(options: BrilliantClientOptions = {}) {
    const baseUrl = options.baseUrl ?? process.env.BRILLIANT_BASE_URL ?? DEFAULT_BASE_URL;
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.userAgent = options.userAgent ?? process.env.BRILLIANT_USER_AGENT ?? DEFAULT_USER_AGENT;
    this.delayMs = options.delayMs ?? Number(process.env.BRILLIANT_DELAY_MS ?? DEFAULT_DELAY_MS);
    this.timeoutMs = options.timeoutMs ?? Number(process.env.BRILLIANT_TIMEOUT_MS ?? DEFAULT_TIMEOUT_MS);
  }

  private async fetchText(url: string, init: RequestInit = {}): Promise<string> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const res = await fetch(url, {
        ...init,
        headers: {
          "user-agent": this.userAgent,
          "accept": "text/html,application/json,*/*",
          ...(init.headers as Record<string, string> | undefined),
        },
        signal: controller.signal,
      });
      const text = await res.text();
      if (!res.ok) {
        // Do not include response body (may be large / not needed); status is enough.
        throw new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
      }
      return text;
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new Error(`Timeout after ${this.timeoutMs}ms for ${url}`);
      }
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  private async fetchJson<T>(url: string, init: RequestInit = {}): Promise<T> {
    const text = await this.fetchText(url, {
      ...init,
      headers: {
        accept: "application/json,*/*",
        ...(init.headers as Record<string, string> | undefined),
      },
    });
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new Error(`Expected JSON from ${url} but could not parse response`);
    }
  }

  async getBuildId(): Promise<string> {
    const html = await this.fetchText(`${this.baseUrl}/courses/`);
    const match = html.match(/"buildId":"([^"]+)"/);
    if (!match || !match[1]) {
      throw new Error("Could not locate Next.js buildId on /courses/ page");
    }
    return match[1];
  }

  async getCatalogCourses(): Promise<CatalogCourse[]> {
    const payload = {
      operationName: "GetTopicsPage",
      variables: { includeArchivedCourses: true, includePlans: false },
      query: TOPICS_QUERY,
    };
    const res = await this.fetchJson<GraphQLResponse<TopicsPageData>>(`${this.baseUrl}/graphql`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "origin": this.baseUrl,
        "referer": `${this.baseUrl}/courses/`,
      },
      body: JSON.stringify(payload),
    });

    if (res.errors && res.errors.length > 0) {
      const msg = res.errors.map((e) => e.message ?? "unknown GraphQL error").join("; ");
      throw new Error(`GraphQL error: ${msg}`);
    }
    if (!res.data) {
      throw new Error("GraphQL response missing data");
    }

    const bySlug = new Map<string, CatalogCourse>();
    const learningPaths = Array.isArray(res.data.learningPaths) ? res.data.learningPaths : [];

    for (const lp of learningPaths) {
      const lpSlug = asString(lp.slug) ?? "";
      const lpTitle = asString(lp.title) ?? lpSlug;
      const catalogSection = asString(lp.catalogSection);
      const levels = Array.isArray(lp.levels) ? lp.levels : [];
      for (const level of levels) {
        const levelNumber = asNumber(level.number);
        const courses = Array.isArray(level.courses) ? level.courses : [];
        for (const c of courses) {
          const slug = asString(c.slug);
          if (!slug) continue;
          const existing = bySlug.get(slug);
          const subject: SubjectPlacement = {
            catalogSection,
            learningPathSlug: lpSlug,
            learningPathTitle: lpTitle,
            levelNumber,
          };
          if (existing) {
            const has = existing.subjects.some(
              (s) => s.learningPathSlug === subject.learningPathSlug && s.levelNumber === subject.levelNumber,
            );
            if (!has) existing.subjects.push(subject);
            // Fill missing description/id/title from catalog if encountered
            if (!existing.description && asString(c.description)) existing.description = asString(c.description);
            if (!existing.id && asString(c.id)) existing.id = asString(c.id);
          } else {
            bySlug.set(slug, {
              id: asString(c.id),
              slug,
              title: asString(c.title),
              description: asString(c.description),
              imageUrl: asString(c.imageUrl),
              isNew: asBoolean(c.isNew),
              retiringOn: asString(c.retiringOn),
              archived: false,
              subjects: [subject],
            });
          }
        }
      }
    }

    const archived = Array.isArray(res.data.archivedCourses) ? res.data.archivedCourses : [];
    for (const c of archived) {
      const slug = asString(c.slug);
      if (!slug) continue;
      const existing = bySlug.get(slug);
      if (existing) {
        existing.archived = true;
        if (!existing.description && asString(c.description)) existing.description = asString(c.description);
        if (!existing.id && asString(c.id)) existing.id = asString(c.id);
        if (existing.isNew === null) existing.isNew = asBoolean(c.isNew);
        if (existing.retiringOn === null) existing.retiringOn = asString(c.retiringOn);
      } else {
        bySlug.set(slug, {
          id: asString(c.id),
          slug,
          title: asString(c.title),
          description: asString(c.description),
          imageUrl: asString(c.imageUrl),
          isNew: asBoolean(c.isNew),
          retiringOn: asString(c.retiringOn),
          archived: true,
          subjects: [],
        });
      }
    }

    return Array.from(bySlug.values()).sort((a, b) => a.slug.localeCompare(b.slug));
  }

  async getCourseDetail(slug: string, buildId: string): Promise<CoursePageData["pageProps"] extends infer _ ? NonNullable<CoursePageData["pageProps"]>["pageProps"] extends infer __ ? any : never : never> {
    // Next.js course data endpoint (public). Requires current buildId.
    const url = `${this.baseUrl}/_next/data/${encodeURIComponent(buildId)}/en/courses/${encodeURIComponent(slug)}.json?slug=${encodeURIComponent(slug)}`;
    const data = await this.fetchJson<CoursePageData>(url, {
      headers: { "x-nextjs-data": "1", "referer": `${this.baseUrl}/courses/` },
    });
    const courseV2 = data?.pageProps?.pageProps?.data?.courseV2;
    if (!courseV2 || typeof courseV2 !== "object") {
      throw new Error(`Course data missing courseV2 for slug '${slug}'`);
    }
    return courseV2 as Record<string, unknown>;
  }

  private normalizeCourse(catalog: CatalogCourse, detail: Record<string, unknown> | null): Course {
    const gameboard = (detail?.["gameboardV2"] as JsonMap | null) ?? null;
    const levels = Array.isArray(gameboard?.["levels"]) ? (gameboard?.["levels"] as Array<JsonMap>) : [];

    const chapters: Chapter[] = levels.map((level) => {
      const bullets = [asString(level["descriptionBullet1"]), asString(level["descriptionBullet2"])].filter(
        (v): v is string => typeof v === "string" && v.length > 0,
      );
      const nodes = Array.isArray(level["nodesV2"]) ? (level["nodesV2"] as Array<JsonMap>) : [];
      const lessons: LessonNode[] = nodes.map((node) => ({
        type: asString(node["__typename"]) ?? "UnknownNode",
        nodeKey: asString(node["nodeKey"]),
        slug: asString(node["lessonSlug"]),
        title: asString(node["title"]),
        contentUrl: asString(node["contentUrl"]),
      }));
      return {
        slug: asString(level["slug"]),
        name: asString(level["name"]),
        descriptionBullets: bullets,
        lessons,
      };
    });

    const detailDescription = asString(detail?.["description"]);
    const introText = asString(detail?.["introText"]);

    return {
      id: asString(detail?.["id"]) ?? catalog.id,
      title: asString(detail?.["title"]) ?? catalog.title,
      slug: catalog.slug,
      url: `${this.baseUrl}/courses/${catalog.slug}/`,
      subjects: catalog.subjects,
      difficulty: null, // Public data inspected exposes no difficulty/level rating field.
      description: detailDescription ?? catalog.description ?? introText,
      longDescription: introText && introText !== (detailDescription ?? catalog.description) ? introText : null,
      lessonCount: asNumber(detail?.["lessonCount"]),
      exerciseCount: asNumber(detail?.["exerciseCount"]),
      isNew: asBoolean(detail?.["isNew"]) ?? catalog.isNew,
      retiringOn: asString(detail?.["retiringOn"]) ?? catalog.retiringOn,
      archived: catalog.archived,
      chapters,
    };
  }

  async getFullCatalog(options: { slugs?: string[]; limit?: number; concurrency?: number } = {}): Promise<CatalogResult> {
    const notes: string[] = [];
    console.error("[brilliant] fetching buildId and catalog...");
    const buildId = await this.getBuildId();
    console.error(`[brilliant] buildId=${buildId}`);
    const catalogCourses = await this.getCatalogCourses();
    console.error(`[brilliant] catalog courses discovered: ${catalogCourses.length}`);

    let selected = catalogCourses;
    if (options.slugs && options.slugs.length > 0) {
      const wanted = new Set(options.slugs);
      selected = catalogCourses.filter((c) => wanted.has(c.slug));
      const missing = options.slugs.filter((s) => !catalogCourses.some((c) => c.slug === s));
      if (missing.length > 0) {
        throw new Error(`Requested slug(s) not found in catalog: ${missing.join(", ")}`);
      }
    }
    if (typeof options.limit === "number" && options.limit >= 0) {
      selected = selected.slice(0, options.limit);
    }

    const concurrency = Math.max(1, Math.floor(options.concurrency ?? 1));
    const results: Course[] = new Array(selected.length);
    let index = 0;
    let completed = 0;
    let failed = 0;

    const worker = async (): Promise<void> => {
      while (true) {
        const current = index;
        index += 1;
        if (current >= selected.length) return;
        const item = selected[current];
        try {
          const detail = await this.getCourseDetail(item.slug, buildId);
          results[current] = this.normalizeCourse(item, detail);
        } catch (error) {
          failed += 1;
          // Keep the item with catalog data rather than dropping it silently.
          const message = errMsg(error);
          console.error(`[brilliant] WARN detail fetch failed for ${item.slug}: ${message}`);
          results[current] = this.normalizeCourse(item, null);
        }
        completed += 1;
        if (completed % 10 === 0 || completed === selected.length) {
          console.error(`[brilliant] progress ${completed}/${selected.length} (failed=${failed})`);
        }
        if (this.delayMs > 0) await sleep(this.delayMs);
      }
    };

    const workers = Array.from({ length: Math.min(concurrency, selected.length) }, () => worker());
    await Promise.all(workers);

    // Sanity note: difficulty not present in public data we inspected.
    notes.push("difficulty is null because no difficulty/level rating field was found in the public catalog/course data inspected");
    notes.push(`chapters/lessons come from each course's public gameboardV2 structure`);
    if (failed > 0) notes.push(`${failed} course(s) used catalog-only fallback because detail fetch failed (see stderr warnings)`);

    return {
      source: `${this.baseUrl}/courses/`,
      fetchedAt: new Date().toISOString(),
      courseCount: results.length,
      courses: results,
      notes,
    };
  }
}

function parseArgs(argv: string[]): { slugs: string[]; limit?: number; concurrency?: number } {
  const slugs: string[] = [];
  let limit: number | undefined;
  let concurrency: number | undefined;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--slug") {
      const v = argv[++i];
      if (v) slugs.push(v);
    } else if (arg.startsWith("--slug=")) {
      slugs.push(arg.slice("--slug=".length));
    } else if (arg === "--limit") {
      const v = argv[++i];
      if (v) limit = Number(v);
    } else if (arg.startsWith("--limit=")) {
      limit = Number(arg.slice("--limit=".length));
    } else if (arg === "--concurrency") {
      const v = argv[++i];
      if (v) concurrency = Number(v);
    } else if (arg.startsWith("--concurrency=")) {
      concurrency = Number(arg.slice("--concurrency=".length));
    } else if (arg === "--help" || arg === "-h") {
      console.error("Usage: npx tsx api_client.ts [--slug <slug>] [--limit N] [--concurrency N]");
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(2);
    }
  }
  return { slugs, limit, concurrency };
}

async function main(): Promise<void> {
  const here = path.dirname(fileURLToPath(import.meta.url));
  loadDotEnv(path.join(here, ".env"));

  const args = parseArgs(process.argv.slice(2));
  const client = new BrilliantCatalogClient();
  const result = await client.getFullCatalog({
    slugs: args.slugs.length ? args.slugs : undefined,
    limit: args.limit,
    concurrency: args.concurrency,
  });

  // JSON result to stdout only.
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
}

const isDirectRun = (() => {
  try {
    const argv1 = process.argv[1];
    if (!argv1) return false;
    return path.resolve(argv1) === path.resolve(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
})();

if (isDirectRun) {
  main().catch((error) => {
    const message = errMsg(error);
    console.error(`[brilliant] ERROR: ${message}`);
    process.exit(1);
  });
}
