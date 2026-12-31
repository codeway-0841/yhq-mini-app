/**
 * Read-only TypeScript client for Brilliant's "How AI Works" course
 * (https://brilliant.org/courses/how-llms-work/).
 *
 * What it fetches (HTTP GET only):
 *   1. Course overview page -> Next.js __NEXT_DATA__ (chapters + 31 lesson nodes + contentUrl).
 *   2. Each lesson page -> Next.js __NEXT_DATA__ (lessonContent pages/glossary, checkPracticeSet,
 *      signed CloudFront assetBundleUrl and practice cdnUrl).
 *   3. Each signed CloudFront bundle JSON -> interactivesManifest + compiledJs.
 *
 * How options and answers are read without submitting anything to Brilliant:
 *   Elm widget bundles (compiledJs) are evaluated in a local jsdom window with all network APIs
 *   (fetch, XHR, WebSocket, EventSource, sendBeacon) disabled. Widgets talk to their host over
 *   in-memory Elm ports (fromManagerToInteractive / fromInteractiveToManager). We mount a fresh
 *   local instance per candidate choice, click the choice element in that local DOM, send the
 *   local CheckCorrectness port message, and read MarkCorrect / MarkIncorrect / customMessage.
 *   Single-slot word-bank tiles are placed locally via the widget's own PerformUserAction
 *   (move_tile) port message and likewise checked with CheckCorrectness.
 *   Analytics port messages emitted locally (e.g. TrackEvent) are ignored and never transmitted.
 *   Solution explanations come from lessonContent.explanation / PracticeExplanation steps
 *   (and the Explanation widget for the single steppable explanation in this course).
 *
 * Output contract:
 *   - stdout: JSON result only (printed once at the end on success).
 *   - stderr: progress, warnings, and fatal error messages.
 *   - Exit code: 0 on success, non-zero on failure.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM, VirtualConsole } from "jsdom";

// ---------------------------------------------------------------------------
// Constants (see README.md "Permission and limits" for pacing and stop rules)
// ---------------------------------------------------------------------------

export const COURSE_SLUG = "how-llms-work";
export const COURSE_URL = "https://brilliant.org/courses/how-llms-work/";
export const BASE_ORIGIN = "https://brilliant.org";
export const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36";

/** Minimum milliseconds between consecutive HTTP requests (all requests are sequential). */
export const DEFAULT_REQUEST_DELAY_MS = 1000;
/** Max retries on HTTP 429 (Rate Limited). */
export const MAX_429_RETRIES = 3;
/** Retry-After wait is clamped to [MIN_RETRY_WAIT_MS, MAX_RETRY_WAIT_MS] per retry. */
export const MIN_RETRY_WAIT_MS = 5000;
export const MAX_RETRY_WAIT_MS = 60000;
/** Max redirects followed on brilliant.org lesson/course GETs. */
export const MAX_REDIRECTS = 5;
/** Max widget instances checked concurrently inside one local jsdom window. */
export const WIDGET_CONCURRENCY = 4;
/** Per-widget DOM / correctness wait timeouts (ms). */
export const WIDGET_MOUNT_TIMEOUT_MS = 2000;
export const WIDGET_CHECK_TIMEOUT_MS = 2000;

// ---------------------------------------------------------------------------
// .env loader (no dotenv dependency)
// ---------------------------------------------------------------------------

export function loadDotEnv(filePath: string): void {
  if (!fs.existsSync(filePath)) return;
  for (const rawLine of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

// ---------------------------------------------------------------------------
// Strict interfaces
// ---------------------------------------------------------------------------

export interface CourseNode {
  lessonSlug: string;
  title: string;
  contentUrl: string;
  isMeterLocked: boolean;
  isPremiumLocked: boolean;
  lessonVersionName: string | null;
}

export interface CourseChapter {
  chapterIndex: number;
  slug: string;
  name: string;
  contentAccessStatus: string | null;
  nodes: CourseNode[];
}

export interface ElmAsset {
  __typename?: string;
  name: string;
  forceLightMode?: boolean;
  [key: string]: unknown;
}

export interface TextComponent {
  __typename: "LessonText" | string;
  type?: string;
  text: string;
}

export interface ImageComponent {
  __typename: "LessonImage" | string;
  type?: string;
  url: string;
  alt?: string | null;
  caption?: string | null;
  [key: string]: unknown;
}

export interface InteractiveComponent {
  __typename: "LessonInteractive" | string;
  type?: string;
  asset: ElmAsset;
  [key: string]: unknown;
}

export interface LessonChoiceOption {
  __typename?: string;
  label: string;
  response?: string | null;
}

export interface ChoiceComponent {
  __typename: "LessonChoice" | string;
  type?: string;
  choices: LessonChoiceOption[];
  [key: string]: unknown;
}

export interface LessonExplanation {
  __typename?: string;
  content?: TextComponentLike[][];
  type?: string;
  [key: string]: unknown;
}

export interface ProblemComponent {
  __typename: "LessonProblem" | string;
  type?: string;
  difficulty?: string | null;
  name: string;
  prompt: LessonComponent[];
  explanation?: LessonExplanation | null;
  solvable: ElmAsset;
  [key: string]: unknown;
}

export interface ConceptBoxComponent {
  __typename: "LessonConceptBox" | string;
  type?: string;
  contents: LessonComponent[];
  [key: string]: unknown;
}

export interface VideoComponent {
  __typename: "LessonVideo" | string;
  type?: string;
  url: string;
  [key: string]: unknown;
}

export type TextComponentLike = LessonComponent | Record<string, unknown>;
export type LessonComponent =
  | TextComponent
  | ImageComponent
  | InteractiveComponent
  | ChoiceComponent
  | ProblemComponent
  | ConceptBoxComponent
  | VideoComponent
  | Record<string, unknown>;

export interface LessonPage {
  __typename?: string;
  components: LessonComponent[];
  [key: string]: unknown;
}

export interface LessonContent {
  glossary?: unknown;
  pages: LessonPage[];
  [key: string]: unknown;
}

export interface ComponentAssetRef {
  __typename?: string;
  slug: string;
  assetType?: string;
  forceLightMode?: boolean;
}

export interface PracticeExplanationStep {
  __typename?: string;
  id?: string;
  authoredName?: string;
  text?: string | null;
  componentAsset?: ComponentAssetRef;
}

export interface PracticeExplanation {
  __typename?: string;
  authoredName?: string;
  componentAsset?: ComponentAssetRef;
  steps?: PracticeExplanationStep[];
  [key: string]: unknown;
}

export interface PracticeQuestion {
  __typename?: string;
  id?: string;
  slug?: string;
  name?: string;
  questionText?: string;
  questionSubtext?: string;
  description?: string;
  prompt?: Array<{ slug?: string; authoredName?: string; componentAsset?: ComponentAssetRef }>;
  explanation?: PracticeExplanation | null;
  solvable?: {
    authoredName?: string;
    componentAsset?: ComponentAssetRef;
  };
  [key: string]: unknown;
}

export interface PracticeSetRaw {
  id?: string;
  slug?: string;
  flavor?: string;
  cdnUrl?: string;
  versionInfo?: unknown;
  context?: unknown;
  questions?: PracticeQuestion[];
  [key: string]: unknown;
}

export interface InteractivesManifestEntry {
  toolkit?: string;
  data?: {
    moduleName?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export type InteractivesManifest = Record<string, InteractivesManifestEntry>;

export interface WidgetBundle {
  interactivesManifest?: InteractivesManifest;
  compiledJs?: string;
  universeCommit?: string;
  universeState?: string;
  packageUniverseHash?: string;
  [key: string]: unknown;
}

export type QuestionSource = "lesson_problem" | "inline_choice" | "check_practice";
export type QuestionKind =
  | "multiple_choice"
  | "inline_choice"
  | "word_bank"
  | "interactive";

export interface OptionDetail {
  index: number;
  label: string;
  /** true/false when verified locally via the widget's CheckCorrectness port; null when N/A. */
  isCorrect: boolean | null;
  /** Widget feedback customMessage or LessonChoice per-option response, if any. */
  feedback: string | null;
}

export interface LessonQuestion {
  source: QuestionSource;
  id: string;
  name: string;
  /** 1-based lesson page number (matches Brilliant's #page-N hash), or null for practice sets. */
  pageNumber: number | null;
  difficulty: string | null;
  kind: QuestionKind;
  /** Question / prompt text in markdown (or plain text for practice questionText). */
  prompt: string;
  /** Extra subtext/context (practice questionSubtext, description, or word-bank sentence template). */
  promptContext: string | null;
  /** Asset names of Elm interactives referenced inside the prompt components, if any. */
  promptInteractiveAssets: string[];
  /** Solvable widget asset name and compiled Elm moduleName, when applicable. */
  widget: {
    assetName: string;
    moduleName: string | null;
  } | null;
  /** Answer options (choice labels, MCQ options, or word-bank items). Empty for freeform interactive widgets. */
  options: string[];
  /** Indices into options that are correct (empty array for non-MCQ where no single index applies). */
  correctOptionIndices: number[];
  /** Option strings at correctOptionIndices (null for non-MCQ / unverified). */
  correctAnswers: string[] | null;
  /** Whether correctOptionIndices was verified locally through the widget's CheckCorrectness logic. */
  answerVerifiedLocally: boolean;
  optionDetails: OptionDetail[];
  /** Solution explanation step texts (markdown). */
  solutionSteps: string[];
  /** All solutionSteps joined with blank lines. */
  solutionText: string;
  /** Asset names of interactive widgets embedded in solution steps. */
  solutionInteractiveAssets: string[];
  /** Text rendered inside non-MCQ interactive widgets, if helpful (e.g. model labels). */
  widgetText: string | null;
}

export interface PracticeSetInfo {
  id: string | null;
  slug: string | null;
  flavor: string | null;
  versionInfo: unknown;
  context: unknown;
  /** CloudFront JSON URL without its expiring signature query string. */
  cdnUrlBase: string | null;
  questionCount: number;
}

export interface LessonWidgetsInfo {
  /** Signed lesson assetBundleUrl stripped of its query string (signatures never printed). */
  assetBundleUrlBase: string | null;
  universeCommit: string | null;
  universeState: string | null;
  packageUniverseHash: string | null;
  /** Full interactivesManifest JSON payload from the lesson widget bundle. */
  interactivesManifest: InteractivesManifest;
  /** Full interactivesManifest JSON payload from the practice widget bundle, if present. */
  practiceInteractivesManifest: InteractivesManifest;
  /** Any bundle fetch failure message (null on success). */
  bundleError: string | null;
}

export interface LessonResult {
  chapterIndex: number;
  chapterSlug: string;
  chapterName: string;
  chapterLessonIndex: number;
  lessonIndex: number;
  lessonSlug: string;
  title: string;
  url: string;
  description: string | null;
  versionName: string | null;
  versionId: string | null;
  lessonContent: LessonContent;
  questions: LessonQuestion[];
  questionCounts: {
    total: number;
    lessonProblems: number;
    inlineChoices: number;
    practiceQuestions: number;
    multipleChoice: number;
    wordBank: number;
    interactive: number;
  };
  checkPracticeSet: PracticeSetInfo | null;
  widgets: LessonWidgetsInfo;
}

export interface ChapterSummary {
  chapterIndex: number;
  slug: string;
  name: string;
  lessonCount: number;
}

export interface CourseTotals {
  lessons: number;
  questions: number;
  lessonProblems: number;
  inlineChoices: number;
  practiceQuestions: number;
  multipleChoice: number;
  multipleChoiceVerified: number;
  wordBank: number;
  wordBankVerified: number;
  interactive: number;
}

export interface CourseResult {
  courseSlug: string;
  courseTitle: string;
  courseUrl: string;
  fetchedAt: string;
  chapterCount: number;
  lessonCount: number;
  chapters: ChapterSummary[];
  totals: CourseTotals;
  /** The 31 lesson items (each with full lessonContent, questions with options/solutions, and widget manifests). */
  lessons: LessonResult[];
}

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

export class BrilliantConfigError extends Error {}
export class BrilliantHttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
export class BrilliantAuthError extends BrilliantHttpError {}
export class BrilliantRateLimitError extends BrilliantHttpError {}
export class BrilliantParseError extends Error {}

// ---------------------------------------------------------------------------
// Small utilities
// ---------------------------------------------------------------------------

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function asString(v: unknown): string | null {
  return typeof v === "string" ? v : null;
}

function stripQuery(urlStr: string): string {
  try {
    const u = new URL(urlStr);
    return u.origin + u.pathname;
  } catch {
    return urlStr.split("?")[0] ?? urlStr;
  }
}

function parseNextData(html: string): Record<string, unknown> {
  const match = html.match(
    /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/,
  );
  if (!match || !match[1]) {
    throw new BrilliantParseError("__NEXT_DATA__ script tag not found in HTML response");
  }
  const parsed: unknown = JSON.parse(match[1]);
  if (!isRecord(parsed)) {
    throw new BrilliantParseError("__NEXT_DATA__ is not a JSON object");
  }
  return parsed;
}

function findLevels(obj: unknown, depth = 0): Array<Record<string, unknown>> | null {
  if (depth > 15 || !obj || typeof obj !== "object") return null;
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const found = findLevels(item, depth + 1);
      if (found) return found;
    }
    return null;
  }
  const rec = obj as Record<string, unknown>;
  if (
    Array.isArray(rec.levels) &&
    rec.levels.length > 0 &&
    isRecord(rec.levels[0]) &&
    Array.isArray((rec.levels[0] as Record<string, unknown>).nodesV2)
  ) {
    return rec.levels as Array<Record<string, unknown>>;
  }
  for (const key of Object.keys(rec)) {
    const found = findLevels(rec[key], depth + 1);
    if (found) return found;
  }
  return null;
}

function parseRetryAfterMs(headerValue: string | null): number | null {
  if (!headerValue) return null;
  const seconds = Number(headerValue.trim());
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.round(seconds * 1000);
  }
  const dateMs = Date.parse(headerValue);
  if (!Number.isNaN(dateMs)) {
    return Math.max(0, dateMs - Date.now());
  }
  return null;
}

// ---------------------------------------------------------------------------
// Elm port + component helpers
// ---------------------------------------------------------------------------

interface PortMessage {
  tag: string;
  [key: string]: unknown;
}

interface ElmApp {
  ports?: {
    fromManagerToInteractive?: { send(msg: unknown): void };
    fromInteractiveToManager?: {
      subscribe(cb: (msg: PortMessage) => void): void;
    };
  };
}

interface ElmModule {
  init(args: { flags: Record<string, unknown>; node: unknown }): ElmApp;
}

interface MountedWidget {
  node: HTMLElement;
  inbox: PortMessage[];
  send(msg: unknown): void;
  destroy(): void;
  isCanCheck(): boolean;
}

type JSDOMWindow = JSDOM["window"];

function cleanDomText(el: Element | null): string {
  if (!el) return "";
  const clone = el.cloneNode(true) as Element;
  clone.querySelectorAll("style, script").forEach((n) => n.remove());
  return (clone.textContent || "").replace(/\s+/g, " ").trim();
}

function cleanAriaChoice(aria: string | null): string {
  if (!aria) return "";
  return aria
    .replace(/\s+\([^()]*\)\s+\((?:not\s+)?selected\)\s*$/i, "")
    .trim();
}

async function waitFor(
  cond: () => boolean,
  timeoutMs: number,
  stepMs = 20,
): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (cond()) return true;
    await sleep(stepMs);
  }
  return cond();
}

function createSandboxedDom(lessonUrl: string): JSDOM {
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", () => {});
  virtualConsole.on("error", () => {});
  virtualConsole.on("warn", () => {});
  const dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", {
    url: lessonUrl,
    runScripts: "outside-only",
    pretendToBeVisual: true,
    virtualConsole,
  });
  const w = dom.window;
  // No external resources are loaded by jsdom (resources option is omitted).
  // Disable every network-capable API inside the widget sandbox as well.
  w.XMLHttpRequest.prototype.open = function () {};
  w.XMLHttpRequest.prototype.send = function () {};
  w.fetch = (() =>
    Promise.reject(new Error("Network disabled in local widget sandbox"))) as typeof w.fetch;
  w.WebSocket = class {
    constructor() {
      throw new Error("WebSocket disabled in local widget sandbox");
    }
  } as unknown as typeof w.WebSocket;
  w.EventSource = class {
    constructor() {
      throw new Error("EventSource disabled in local widget sandbox");
    }
  } as unknown as typeof w.EventSource;
  if (w.navigator && "sendBeacon" in w.navigator) {
    w.navigator.sendBeacon = () => false;
  }
  w.matchMedia =
    w.matchMedia ||
    (() =>
      ({
        matches: false,
        media: "",
        onchange: null,
        addListener() {},
        removeListener() {},
        addEventListener() {},
        removeEventListener() {},
        dispatchEvent() {
          return false;
        },
      }) as unknown as MediaQueryList);
  w.ResizeObserver = class {
    constructor(private cb: (entries: unknown[]) => void) {}
    observe(el: unknown) {
      try {
        this.cb([{ target: el, contentRect: { width: 800, height: 600 } }]);
      } catch {
        /* ignore */
      }
    }
    unobserve() {}
    disconnect() {}
  } as unknown as typeof w.ResizeObserver;
  w.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof w.IntersectionObserver;
  w.Element.prototype.scrollIntoView = () => {};
  return dom;
}

function evalBundle(window: JSDOMWindow, code: string | undefined): void {
  if (!code || typeof code !== "string") return;
  try {
    window.eval(code);
  } catch {
    // Some bundles throw a non-fatal trailing error after registering window.Elm modules.
  }
}

function resolveElmModule(
  window: JSDOMWindow,
  moduleName: string,
): ElmModule | null {
  const root = (window as unknown as { Elm?: Record<string, unknown> }).Elm;
  if (!root) return null;
  let cur: unknown = root;
  for (const part of moduleName.split(".")) {
    if (!cur || typeof cur !== "object") return null;
    cur = (cur as Record<string, unknown>)[part];
  }
  if (cur && typeof (cur as ElmModule).init === "function") {
    return cur as ElmModule;
  }
  return null;
}

function mountWidget(
  window: JSDOMWindow,
  mod: ElmModule,
  moduleName: string,
  interactiveType = "playground",
): MountedWidget | null {
  const node = window.document.createElement("div");
  window.document.body.appendChild(node);
  const flags: Record<string, unknown> = {
    visualizationKey: moduleName,
    initialWidth: 800,
    mainModifierKey: "cmd",
    interactiveType,
    location: "v3-lesson",
    experiments: {},
    operatingSystem: null,
    debugMode: false,
    solvableAttemptBehavior: "AllowMultipleAttempts",
  };
  let app: ElmApp;
  try {
    app = mod.init({ flags, node });
  } catch {
    node.remove();
    return null;
  }
  const inbox: PortMessage[] = [];
  let canCheck = false;
  app.ports?.fromInteractiveToManager?.subscribe((m: PortMessage) => {
    inbox.push(m);
    if (m.tag === "CanCheckCorrectnessChanged") {
      canCheck = Boolean(m.canCheckCorrectness);
    }
    // Reply locally to DOM geometry queries only; never perform network calls.
    try {
      if (m.tag === "GetDomElement") {
        app.ports?.fromManagerToInteractive?.send({
          tag: "GotDomElement",
          bucket: m.bucket,
          extraInfo: m.extraInfo ?? null,
          result: {
            scene: { width: 800, height: 600 },
            viewport: { x: 0, y: 0, width: 800, height: 600 },
            element: { x: 0, y: 0, width: 100, height: 40, top: 0, left: 0, right: 100, bottom: 40 },
          },
        });
      } else if (m.tag === "GetDomElements") {
        const results: Record<string, unknown> = {};
        const ids = Array.isArray(m.ids) ? m.ids : [];
        for (const id of ids) {
          if (typeof id !== "string") continue;
          results[id] = {
            scene: { width: 800, height: 600 },
            viewport: { x: 0, y: 0, width: 800, height: 600 },
            element: { x: 0, y: 0, width: 800, height: 100, top: 0, left: 0, right: 800, bottom: 100 },
          };
        }
        app.ports?.fromManagerToInteractive?.send({
          tag: "GotDomElements",
          bucket: m.bucket,
          results,
        });
      }
    } catch {
      /* ignore geometry reply errors */
    }
  });
  return {
    node: node as unknown as HTMLElement,
    inbox,
    send: (msg: unknown) => {
      try {
        app.ports?.fromManagerToInteractive?.send(msg);
      } catch {
        /* ignore port send errors */
      }
    },
    destroy: () => {
      try {
        node.remove();
      } catch {
        /* ignore */
      }
    },
    isCanCheck: () => canCheck,
  };
}

interface WidgetProbeResult {
  kind: QuestionKind;
  options: string[];
  optionDetails: OptionDetail[];
  correctOptionIndices: number[];
  correctAnswers: string[] | null;
  answerVerifiedLocally: boolean;
  widgetText: string;
  bankPrompt: string | null;
  schemaTags: string[];
}

function emptyProbeResult(
  kind: QuestionKind,
  widgetText = "",
  options: string[] = [],
): WidgetProbeResult {
  return {
    kind,
    options,
    optionDetails: options.map((label, index) => ({
      index,
      label,
      isCorrect: null,
      feedback: null,
    })),
    correctOptionIndices: [],
    correctAnswers: null,
    answerVerifiedLocally: false,
    widgetText,
    bankPrompt: null,
    schemaTags: [],
  };
}

function readMoveTileSchema(
  inbox: PortMessage[],
): { itemIds: string[]; slotIds: string[] } | null {
  const schemaMsg = inbox.filter((m) => m.tag === "UserActionSchemaChanged").pop();
  const schema = schemaMsg?.schema;
  if (!isRecord(schema) || !Array.isArray(schema.anyOf)) return null;
  for (const entry of schema.anyOf) {
    if (!isRecord(entry) || !isRecord(entry.properties)) continue;
    const tagProp = entry.properties.tag;
    if (!isRecord(tagProp) || !Array.isArray(tagProp.enum) || !tagProp.enum.includes("move_tile")) {
      continue;
    }
    const itemProp = entry.properties.item;
    const slotProp = entry.properties.slot;
    const itemIds =
      isRecord(itemProp) && Array.isArray(itemProp.enum)
        ? itemProp.enum.filter((x): x is string => typeof x === "string")
        : [];
    const slotIds =
      isRecord(slotProp) && Array.isArray(slotProp.enum)
        ? slotProp.enum.filter((x): x is string => typeof x === "string")
        : [];
    return { itemIds, slotIds };
  }
  return null;
}

function readSchemaTags(inbox: PortMessage[]): string[] {
  const schemaMsg = inbox.filter((m) => m.tag === "UserActionSchemaChanged").pop();
  const schema = schemaMsg?.schema;
  const tags: string[] = [];
  if (isRecord(schema) && Array.isArray(schema.anyOf)) {
    for (const entry of schema.anyOf) {
      if (isRecord(entry) && isRecord(entry.properties)) {
        const tagProp = entry.properties.tag;
        if (isRecord(tagProp) && Array.isArray(tagProp.enum)) {
          for (const v of tagProp.enum) if (typeof v === "string") tags.push(v);
        }
      }
    }
  }
  return tags;
}

function readBankPrompt(node: HTMLElement): string | null {
  const paraAria = Array.from(
    node.querySelectorAll('[aria-description^="outlined answer section"]'),
  )
    .map(
      (el) =>
        (el.getAttribute("aria-description") || "").match(
          /paragraph:\s*(.*?);\s*solve state:/,
        )?.[1],
    )
    .filter((s): s is string => Boolean(s));
  return paraAria[0] ?? null;
}

function readBankLabels(node: HTMLElement, itemIds: string[]): string[] {
  const byDragSource = itemIds.map((id) => {
    const el = node.querySelector(`[data-scene-graph-name="${id}"]`);
    if (!el) return "";
    return (
      cleanDomText(el as unknown as Element) ||
      (el.getAttribute("aria-description") || "")
        .replace(/^Drag source:\s*/, "")
        .replace(/;.*$/, "")
        .trim()
    );
  });
  if (byDragSource.every(Boolean)) return byDragSource;
  const bankEls = Array.from(
    node.querySelectorAll('[data-scene-graph-name^="block-1-bank-item-"]'),
  );
  let fallback = bankEls
    .map((el) => cleanDomText(el as unknown as Element))
    .filter(Boolean);
  if (fallback.length === 0) {
    fallback = Array.from(node.querySelectorAll('[aria-description^="Bank item "]'))
      .map((el) =>
        (el.getAttribute("aria-description") || "")
          .replace(/^Bank item \d+:\s*/, "")
          .trim(),
      )
      .filter(Boolean);
  }
  return itemIds.map((_, i) => byDragSource[i] || fallback[i] || "");
}

async function probeWordBankWidget(
  window: JSDOMWindow,
  mod: ElmModule,
  moduleName: string,
  probe: MountedWidget,
): Promise<WidgetProbeResult> {
  await waitFor(
    () => probe.inbox.some((m) => m.tag === "UserActionSchemaChanged"),
    WIDGET_MOUNT_TIMEOUT_MS,
  );
  await sleep(60);
  const widgetText = cleanDomText(probe.node as unknown as Element);
  const bankPrompt = readBankPrompt(probe.node);
  const schemaTags = readSchemaTags(probe.inbox);
  const mt = readMoveTileSchema(probe.inbox);
  if (!mt || mt.itemIds.length === 0) {
    return emptyProbeResult("interactive", widgetText);
  }
  const { itemIds, slotIds } = mt;
  const labels = readBankLabels(probe.node, itemIds);
  const details: OptionDetail[] = labels.map((label, index) => ({
    index,
    label,
    isCorrect: null,
    feedback: null,
  }));

  // Only single-slot word banks are brute-forceable one tile at a time; this course's
  // 10 word-bank practice questions all have exactly one slot ("block-0-p1-s0").
  if (slotIds.length === 1) {
    const slot = slotIds[0] as string;
    async function checkItem(i: number): Promise<void> {
      const inst = mountWidget(window, mod, moduleName);
      if (!inst) return;
      try {
        await waitFor(
          () => inst.inbox.some((m) => m.tag === "UserActionSchemaChanged"),
          WIDGET_MOUNT_TIMEOUT_MS,
        );
        await sleep(50);
        // Brilliant's local user-action port message: action is a JSON-encoded string.
        inst.send({
          tag: "PerformUserAction",
          action: JSON.stringify({ tag: "move_tile", item: itemIds[i], slot }),
        });
        await waitFor(() => inst.isCanCheck(), 1500);
        const before = inst.inbox.length;
        inst.send({ tag: "CheckCorrectness" });
        await waitFor(
          () =>
            inst.inbox
              .slice(before)
              .some((m) =>
                ["MarkCorrect", "MarkIncorrect", "MarkIncorrectLastTry", "MarkInvalid"].includes(
                  m.tag,
                ),
              ),
          WIDGET_CHECK_TIMEOUT_MS,
        );
        const mark = inst.inbox
          .slice(before)
          .find((m) =>
            ["MarkCorrect", "MarkIncorrect", "MarkIncorrectLastTry", "MarkInvalid"].includes(
              m.tag,
            ),
          );
        if (mark) {
          details[i].isCorrect = mark.tag === "MarkCorrect";
          details[i].feedback =
            typeof mark.customMessage === "string" ? mark.customMessage : null;
        }
      } finally {
        inst.destroy();
      }
    }

    for (let start = 0; start < itemIds.length; start += WIDGET_CONCURRENCY) {
      const batch: Promise<void>[] = [];
      for (let i = start; i < Math.min(start + WIDGET_CONCURRENCY, itemIds.length); i++) {
        batch.push(checkItem(i));
      }
      await Promise.all(batch);
    }
  }

  const verified = details.every((d) => d.isCorrect !== null);
  const correctOptionIndices = verified
    ? details.filter((d) => d.isCorrect === true).map((d) => d.index)
    : [];
  return {
    kind: "word_bank",
    options: labels,
    optionDetails: details,
    correctOptionIndices,
    correctAnswers: verified ? correctOptionIndices.map((i) => labels[i] ?? "") : null,
    answerVerifiedLocally: verified && correctOptionIndices.length > 0,
    widgetText,
    bankPrompt,
    schemaTags,
  };
}

async function probeGeneralWidget(
  window: JSDOMWindow,
  mod: ElmModule,
  moduleName: string,
  existing?: MountedWidget,
): Promise<WidgetProbeResult> {
  const inst = existing ?? mountWidget(window, mod, moduleName);
  if (!inst) {
    return emptyProbeResult("interactive");
  }
  try {
    await waitFor(
      () => inst.inbox.some((m) => m.tag === "SetupSucceeded"),
      WIDGET_MOUNT_TIMEOUT_MS,
    );
    await sleep(80);
    const schemaTags = readSchemaTags(inst.inbox);
    const bankPrompt = readBankPrompt(inst.node);
    const mt = readMoveTileSchema(inst.inbox);
    if (schemaTags.includes("move_tile") || mt) {
      return await probeWordBankWidget(window, mod, moduleName, inst);
    }
    return {
      ...emptyProbeResult("interactive", cleanDomText(inst.node as unknown as Element)),
      bankPrompt,
      schemaTags,
    };
  } finally {
    if (!existing) inst.destroy();
  }
}

async function extractWidgetBehavior(
  window: JSDOMWindow,
  moduleName: string | null,
): Promise<WidgetProbeResult> {
  const mod = moduleName ? resolveElmModule(window, moduleName) : null;
  if (!mod || !moduleName) {
    return emptyProbeResult("interactive");
  }
  const probe = mountWidget(window, mod, moduleName);
  if (!probe) {
    return emptyProbeResult("interactive");
  }
  try {
    const hasMcq = await waitFor(
      () => probe.node.querySelectorAll('[data-scene-graph-name^="mcq-choice-"]').length > 0,
      1200,
    );
    if (!hasMcq) {
      return await probeGeneralWidget(window, mod, moduleName, probe);
    }
    const allNamed = Array.from(
      probe.node.querySelectorAll('[data-scene-graph-name^="mcq-choice-"]'),
    );
    const choiceEls = allNamed.filter((el) =>
      /^mcq-choice-\d+$/.test(el.getAttribute("data-scene-graph-name") || ""),
    );
    const ordered = choiceEls.slice().sort((a, b) => {
      const ia = Number((a.getAttribute("data-scene-graph-name") || "").replace("mcq-choice-", ""));
      const ib = Number((b.getAttribute("data-scene-graph-name") || "").replace("mcq-choice-", ""));
      return ia - ib;
    });
    const options = ordered.map(
      (el) =>
        cleanDomText(el as unknown as Element) ||
        cleanAriaChoice(el.getAttribute("aria-description")),
    );
    const count = options.length;
    return await runMcqOptionChecks(window, mod, moduleName, options, count, probe);
  } finally {
    probe.destroy();
  }
}

async function runMcqOptionChecks(
  window: JSDOMWindow,
  mod: ElmModule,
  moduleName: string,
  options: string[],
  count: number,
  probe: MountedWidget,
): Promise<WidgetProbeResult> {
  const widgetText = cleanDomText(probe.node as unknown as Element);
  const details: OptionDetail[] = options.map((label, index) => ({
    index,
    label,
    isCorrect: null,
    feedback: null,
  }));

  async function checkOne(i: number): Promise<void> {
    const inst = mountWidget(window, mod, moduleName);
    if (!inst) return;
    try {
      const ready = await waitFor(
        () =>
          inst.node.querySelectorAll(
            `[data-scene-graph-name="mcq-choice-${i}"]`,
          ).length > 0,
        WIDGET_MOUNT_TIMEOUT_MS,
      );
      if (!ready) return;
      const el = inst.node.querySelector(
        `[data-scene-graph-name="mcq-choice-${i}"]`,
      ) as unknown as { click?: () => void } | null;
      if (el && typeof el.click === "function") el.click();
      await waitFor(() => inst.isCanCheck(), 1000);
      const before = inst.inbox.length;
      inst.send({ tag: "CheckCorrectness" });
      await waitFor(
        () =>
          inst.inbox
            .slice(before)
            .some((m) =>
              ["MarkCorrect", "MarkIncorrect", "MarkIncorrectLastTry", "MarkInvalid"].includes(
                m.tag,
              ),
            ),
        WIDGET_CHECK_TIMEOUT_MS,
      );
      const msgs = inst.inbox.slice(before);
      const mark = msgs.find((m) =>
        ["MarkCorrect", "MarkIncorrect", "MarkIncorrectLastTry", "MarkInvalid"].includes(m.tag),
      );
      if (mark) {
        details[i].isCorrect = mark.tag === "MarkCorrect";
        details[i].feedback =
          typeof mark.customMessage === "string" ? mark.customMessage : null;
      }
    } finally {
      inst.destroy();
    }
  }

  for (let start = 0; start < count; start += WIDGET_CONCURRENCY) {
    const batch: Promise<void>[] = [];
    for (let i = start; i < Math.min(start + WIDGET_CONCURRENCY, count); i++) {
      batch.push(checkOne(i));
    }
    await Promise.all(batch);
  }

  const correctOptionIndices = details.filter((d) => d.isCorrect === true).map((d) => d.index);
  const verified = details.every((d) => d.isCorrect !== null);
  return {
    kind: "multiple_choice",
    options,
    optionDetails: details,
    correctOptionIndices: verified ? correctOptionIndices : [],
    correctAnswers: verified ? correctOptionIndices.map((i) => options[i] ?? "") : null,
    answerVerifiedLocally: verified && correctOptionIndices.length > 0,
    widgetText,
    bankPrompt: null,
    schemaTags: readSchemaTags(probe.inbox),
  };
}

// ---------------------------------------------------------------------------
// Content / explanation rendering helpers
// ---------------------------------------------------------------------------

function componentText(comp: LessonComponent | Record<string, unknown>): string {
  const rec = comp as Record<string, unknown>;
  const typename = asString(rec.__typename) || asString(rec.type) || "";
  if (typeof rec.text === "string") return rec.text;
  if (typename === "LessonImage" || rec.type === "image") {
    const alt = asString(rec.alt) || asString(rec.caption) || "image";
    return `[Image: ${alt}]`;
  }
  if (typename === "LessonInteractive") {
    const asset = rec.asset as ElmAsset | undefined;
    return `[Interactive: ${asset?.name ?? "widget"}]`;
  }
  if (typename === "LessonConceptBox" && Array.isArray(rec.contents)) {
    return (rec.contents as LessonComponent[]).map(componentText).join("\n");
  }
  return "";
}

function renderComponents(comps: Array<LessonComponent | Record<string, unknown>>): string {
  return comps.map(componentText).filter(Boolean).join("\n\n").trim();
}

function collectAssetNames(
  comps: Array<LessonComponent | Record<string, unknown>> | undefined,
): string[] {
  const out = new Set<string>();
  if (!Array.isArray(comps)) return [];
  const visit = (items: Array<LessonComponent | Record<string, unknown>>) => {
    for (const c of items) {
      const rec = c as Record<string, unknown>;
      if (isRecord(rec.asset) && typeof rec.asset.name === "string") {
        out.add(rec.asset.name);
      }
      if (Array.isArray(rec.contents)) visit(rec.contents as LessonComponent[]);
    }
  };
  visit(comps);
  return [...out];
}

// ---------------------------------------------------------------------------
// Client class
// ---------------------------------------------------------------------------

export interface BrilliantClientOptions {
  sessionCookie?: string;
  csrfToken?: string;
  cfClearance?: string;
  requestDelayMs?: number;
  onProgress?: (message: string) => void;
}

interface RawLessonPageProps {
  lesson: Record<string, unknown>;
  lessonContent: LessonContent;
}

export class BrilliantClient {
  private readonly sessionCookie: string;
  private readonly csrfToken: string;
  private readonly cfClearance: string;
  private readonly requestDelayMs: number;
  private readonly log: (msg: string) => void;
  private lastRequestStartedAt = 0;

  constructor(options: BrilliantClientOptions = {}) {
    this.sessionCookie =
      options.sessionCookie ?? process.env.BRILLIANT_SESSION_COOKIE ?? "";
    this.csrfToken = options.csrfToken ?? process.env.BRILLIANT_CSRF_TOKEN ?? "";
    this.cfClearance =
      options.cfClearance ?? process.env.BRILLIANT_CF_CLEARANCE ?? "";
    if (!this.sessionCookie || !this.csrfToken) {
      throw new BrilliantConfigError(
        "Missing credentials: set BRILLIANT_SESSION_COOKIE and BRILLIANT_CSRF_TOKEN (and usually BRILLIANT_CF_CLEARANCE) in .env next to api_client.ts",
      );
    }
    const envDelay = Number(process.env.BRILLIANT_REQUEST_DELAY_MS);
    this.requestDelayMs =
      options.requestDelayMs ??
      (Number.isFinite(envDelay) && envDelay >= 0 && process.env.BRILLIANT_REQUEST_DELAY_MS
        ? envDelay
        : DEFAULT_REQUEST_DELAY_MS);
    this.log = options.onProgress ?? ((m: string) => process.stderr.write(m + "\n"));
  }

  private async pace(): Promise<void> {
    const now = Date.now();
    const elapsed = now - this.lastRequestStartedAt;
    const waitMs = this.requestDelayMs - elapsed;
    if (waitMs > 0) await sleep(waitMs);
    this.lastRequestStartedAt = Date.now();
  }

  private buildHeaders(authenticated: boolean): Record<string, string> {
    const headers: Record<string, string> = {
      "User-Agent": USER_AGENT,
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,application/json;q=0.8,*/*;q=0.7",
      "Accept-Language": "en-US,en;q=0.9",
    };
    if (authenticated) {
      const cookies = [
        `sessionid=${this.sessionCookie}`,
        `csrftoken=${this.csrfToken}`,
      ];
      if (this.cfClearance) cookies.push(`cf_clearance=${this.cfClearance}`);
      headers.Cookie = cookies.join("; ");
    }
    return headers;
  }

  private isBrilliantHost(url: URL): boolean {
    return url.hostname === "brilliant.org" || url.hostname.endsWith(".brilliant.org");
  }

  private assertAllowedHost(url: URL, allowExternalHost: boolean): void {
    if (!allowExternalHost && !this.isBrilliantHost(url)) {
      throw new BrilliantHttpError(
        0,
        `Refusing to request or redirect to unexpected host: ${url.hostname}`,
      );
    }
    if (url.protocol !== "https:") {
      throw new BrilliantHttpError(0, `Refusing non-HTTPS request: ${url.toString()}`);
    }
  }

  private async httpGet(
    urlStr: string,
    options: { authenticated?: boolean; allowExternalHost?: boolean } = {},
  ): Promise<{ url: string; status: number; text: string }> {
    const allowExternal = options.allowExternalHost ?? false;
    let current = new URL(urlStr);
    this.assertAllowedHost(current, allowExternal);

    for (let redirectCount = 0; redirectCount <= MAX_REDIRECTS; redirectCount++) {
      let attempt = 0;
      for (;;) {
        await this.pace();
        // Credentials are only ever attached when authenticated=true AND the current
        // request/redirect target is on brilliant.org. CloudFront never receives cookies.
        const sendAuth = (options.authenticated ?? true) && this.isBrilliantHost(current);
        const res = await fetch(current.toString(), {
          method: "GET",
          headers: this.buildHeaders(sendAuth),
          redirect: "manual",
          signal: AbortSignal.timeout(30_000),
        });

        // Handle 429 with Retry-After backoff (bounded retries).
        if (res.status === 429) {
          if (attempt >= MAX_429_RETRIES) {
            throw new BrilliantRateLimitError(
              429,
              `HTTP 429 (Too Many Requests) persisted after ${MAX_429_RETRIES} retries for ${current.pathname}`,
            );
          }
          const rawRetryAfter = parseRetryAfterMs(res.headers.get("retry-after"));
          const baseWait =
            rawRetryAfter !== null
              ? rawRetryAfter
              : MIN_RETRY_WAIT_MS * (attempt + 1);
          const waitMs = Math.min(
            MAX_RETRY_WAIT_MS,
            Math.max(MIN_RETRY_WAIT_MS, baseWait),
          );
          this.log(
            `Received HTTP 429 for ${current.pathname}; waiting ${waitMs} ms before retry ${attempt + 1}/${MAX_429_RETRIES}`,
          );
          await sleep(waitMs);
          attempt++;
          continue;
        }

        // Never retry 401/403: stop immediately (exit code 1, nothing on stdout).
        if (res.status === 401 || res.status === 403) {
          throw new BrilliantAuthError(
            res.status,
            `HTTP ${res.status} for ${current.pathname}; session/Cloudflare clearance rejected or access forbidden (signed URL may also have expired)`,
          );
        }

        // Redirects (cookies only ever re-attached on brilliant.org hosts).
        if (res.status >= 300 && res.status < 400) {
          const location = res.headers.get("location");
          if (!location) {
            throw new BrilliantHttpError(
              res.status,
              `HTTP ${res.status} redirect without Location for ${current.pathname}`,
            );
          }
          const nextUrl = new URL(location, current);
          this.assertAllowedHost(nextUrl, allowExternal);
          current = nextUrl;
          break; // break inner retry loop -> outer redirect loop continues
        }

        if (!res.ok) {
          throw new BrilliantHttpError(
            res.status,
            `HTTP ${res.status} for ${current.toString()}`,
          );
        }

        const text = await res.text();
        return { url: current.toString(), status: res.status, text };
      }
    }
    throw new BrilliantHttpError(0, `Exceeded ${MAX_REDIRECTS} redirects for ${urlStr}`);
  }

  private async fetchWidgetBundle(
    signedUrl: string,
    label: string,
  ): Promise<WidgetBundle> {
    // CloudFront signed URLs are fetched without brilliant.org cookies (authenticated: false).
    const res = await this.httpGet(signedUrl, {
      authenticated: false,
      allowExternalHost: true,
    });
    try {
      const data: unknown = JSON.parse(res.text);
      if (!isRecord(data)) {
        throw new BrilliantParseError(`Widget bundle is not a JSON object (${label})`);
      }
      return data as WidgetBundle;
    } catch (err) {
      if (err instanceof BrilliantParseError) throw err;
      throw new BrilliantParseError(`Failed to parse widget bundle JSON (${label})`);
    }
  }

  async getCourseChapters(): Promise<CourseChapter[]> {
    this.log(`Fetching course overview: ${COURSE_URL}`);
    const res = await this.httpGet(COURSE_URL, { authenticated: true });
    const nextData = parseNextData(res.text);
    const props = isRecord(nextData.props) ? nextData.props : {};
    const pageProps = isRecord(props.pageProps) ? props.pageProps : {};
    const levels = findLevels(pageProps);
    if (!levels) {
      throw new BrilliantParseError("Could not find course levels in course page __NEXT_DATA__");
    }
    return levels.map((lv, idx): CourseChapter => {
      const nodesRaw = Array.isArray(lv.nodesV2) ? lv.nodesV2 : [];
      const nodes: CourseNode[] = [];
      for (const n of nodesRaw) {
        if (!isRecord(n)) continue;
        const lessonSlug = asString(n.lessonSlug);
        const contentUrl = asString(n.contentUrl);
        if (!lessonSlug || !contentUrl) continue;
        nodes.push({
          lessonSlug,
          title: asString(n.title) ?? lessonSlug,
          contentUrl,
          isMeterLocked: Boolean(n.isMeterLocked),
          isPremiumLocked: Boolean(n.isPremiumLocked),
          lessonVersionName: asString(n.lessonVersionName),
        });
      }
      return {
        chapterIndex: idx + 1,
        slug: asString(lv.slug) ?? `chapter-${idx + 1}`,
        name: asString(lv.name) ?? `Chapter ${idx + 1}`,
        contentAccessStatus: asString(lv.contentAccessStatus),
        nodes,
      };
    });
  }

  private extractPageProps(html: string, expectedSlug: string): RawLessonPageProps {
    const nextData = parseNextData(html);
    const props = isRecord(nextData.props) ? nextData.props : {};
    const outer = isRecord(props.pageProps) ? props.pageProps : {};
    const inner = isRecord(outer.pageProps) ? outer.pageProps : null;
    const pp =
      outer.lessonContent && outer.lesson ? outer : inner && inner.lessonContent ? inner : outer;
    const lesson = isRecord(pp.lesson) ? pp.lesson : null;
    const lessonContent = isRecord(pp.lessonContent) ? pp.lessonContent : null;
    if (!lesson || !lessonContent || !Array.isArray(lessonContent.pages)) {
      throw new BrilliantParseError(
        `Lesson "${expectedSlug}" response lacked lessonContent/lesson (possible login redirect or paywall)`,
      );
    }
    return { lesson, lessonContent: lessonContent as unknown as LessonContent };
  }

  async fetchLesson(
    chapter: CourseChapter,
    node: CourseNode,
    chapterLessonIndex: number,
    globalLessonIndex: number,
  ): Promise<LessonResult> {
    const requestedUrl = new URL(node.contentUrl, BASE_ORIGIN).toString();
    this.log(
      `[${globalLessonIndex}] Fetching lesson ${node.lessonSlug} (${requestedUrl})`,
    );
    const pageRes = await this.httpGet(requestedUrl, { authenticated: true });
    const { lesson, lessonContent } = this.extractPageProps(
      pageRes.text,
      node.lessonSlug,
    );

    const lessonSlug = asString(lesson.slug) ?? node.lessonSlug;
    const title = asString(lesson.title) ?? node.title;
    const contentCourse = isRecord(lesson.contentCourse) ? lesson.contentCourse : null;

    // Fetch widget JSON bundles (fresh signed URLs per run; query signatures never emitted).
    const assetBundleUrl = asString(lesson.assetBundleUrl);
    const cpsRaw = isRecord(lesson.checkPracticeSet)
      ? (lesson.checkPracticeSet as PracticeSetRaw)
      : null;
    const practiceCdnUrl = cpsRaw ? asString(cpsRaw.cdnUrl) : null;

    let lessonBundle: WidgetBundle | null = null;
    let practiceBundle: WidgetBundle | null = null;
    let bundleError: string | null = null;
    try {
      if (assetBundleUrl) {
        lessonBundle = await this.fetchWidgetBundle(assetBundleUrl, `${lessonSlug} lesson bundle`);
      }
      if (practiceCdnUrl) {
        practiceBundle = await this.fetchWidgetBundle(
          practiceCdnUrl,
          `${lessonSlug} practice bundle`,
        );
      }
    } catch (err) {
      bundleError = err instanceof Error ? err.message : String(err);
      this.log(`WARNING: ${lessonSlug}: ${bundleError}`);
    }

    const lessonManifest: InteractivesManifest =
      lessonBundle?.interactivesManifest &&
      typeof lessonBundle.interactivesManifest === "object"
        ? lessonBundle.interactivesManifest
        : {};
    const practiceManifest: InteractivesManifest =
      practiceBundle?.interactivesManifest &&
      typeof practiceBundle.interactivesManifest === "object"
        ? practiceBundle.interactivesManifest
        : {};

    // Extract options / verified answers locally in an offline sandboxed jsdom window.
    const dom = createSandboxedDom(pageRes.url);
    const questions: LessonQuestion[] = [];
    try {
      evalBundle(dom.window, lessonBundle?.compiledJs);
      if (practiceBundle) evalBundle(dom.window, practiceBundle.compiledJs);

      const pages = Array.isArray(lessonContent.pages) ? lessonContent.pages : [];
      for (let p = 0; p < pages.length; p++) {
        const pageNumber = p + 1;
        const comps = Array.isArray(pages[p]?.components) ? pages[p].components : [];
        for (let c = 0; c < comps.length; c++) {
          const comp = comps[c] as Record<string, unknown>;
          const typename = asString(comp.__typename);

          if (typename === "LessonProblem") {
            const prob = comp as unknown as ProblemComponent;
            const assetName = prob.solvable?.name ?? "";
            const entry = lessonManifest[assetName];
            const moduleName = asString(entry?.data?.moduleName);
            const behavior = await extractWidgetBehavior(dom.window, moduleName);

            const explanationContent = Array.isArray(prob.explanation?.content)
              ? prob.explanation!.content!
              : [];
            const solutionSteps = explanationContent
              .map((step) => renderComponents(step))
              .filter(Boolean);
            const solutionInteractiveAssets = [
              ...new Set(
                explanationContent.flatMap((step) => collectAssetNames(step)),
              ),
            ];

            const isChoiceLike =
              behavior.kind === "multiple_choice" || behavior.kind === "word_bank";

            questions.push({
              source: "lesson_problem",
              id: prob.name,
              name: prob.name,
              pageNumber,
              difficulty: prob.difficulty ?? null,
              kind: behavior.kind,
              prompt: renderComponents(prob.prompt || []),
              promptContext:
                behavior.kind !== "multiple_choice" ? behavior.bankPrompt : null,
              promptInteractiveAssets: collectAssetNames(prob.prompt || []),
              widget: { assetName, moduleName },
              options: behavior.options,
              correctOptionIndices: behavior.correctOptionIndices,
              correctAnswers: isChoiceLike ? behavior.correctAnswers : null,
              answerVerifiedLocally: behavior.answerVerifiedLocally,
              optionDetails: behavior.optionDetails,
              solutionSteps,
              solutionText: solutionSteps.join("\n\n"),
              solutionInteractiveAssets,
              widgetText:
                behavior.widgetText.length > 0 ? behavior.widgetText : null,
            });
          } else if (typename === "LessonChoice") {
            const ch = comp as unknown as ChoiceComponent;
            // Prompt context: walk back on the same page collecting text/image/interactive
            // components up to (not including) the previous problem or choice.
            const contextParts: string[] = [];
            const nearbyComponents: LessonComponent[] = [];
            for (let k = c - 1; k >= 0; k--) {
              const prev = comps[k] as Record<string, unknown>;
              const pt = prev.__typename;
              if (pt === "LessonProblem" || pt === "LessonChoice") break;
              contextParts.unshift(componentText(prev).trim());
              nearbyComponents.unshift(prev as LessonComponent);
            }
            const prompt = contextParts.filter(Boolean).join("\n\n");
            const options = ch.choices.map((x) => x.label);
            const optionDetails: OptionDetail[] = ch.choices.map((x, index) => ({
              index,
              label: x.label,
              isCorrect: null, // LessonChoice is a self-check/reflection poll; Brilliant provides per-choice response text only.
              feedback: x.response ?? null,
            }));
            const feedbackSteps = ch.choices
              .filter((x) => Boolean(x.response && x.response.trim()))
              .map((x) => `${x.label} -> ${x.response!.trim()}`);
            questions.push({
              source: "inline_choice",
              id: `${lessonSlug}-p${pageNumber}-choice-${c}`,
              name: `${lessonSlug}_page${pageNumber}_choice${c}`,
              pageNumber,
              difficulty: null,
              kind: "inline_choice",
              prompt,
              promptContext: null,
              promptInteractiveAssets: collectAssetNames(nearbyComponents),
              widget: null,
              options,
              correctOptionIndices: [],
              correctAnswers: null,
              answerVerifiedLocally: false,
              optionDetails,
              solutionSteps: feedbackSteps,
              solutionText: feedbackSteps.join("\n"),
              solutionInteractiveAssets: [],
              widgetText: null,
            });
          }
        }
      }

      const practiceQuestions = Array.isArray(cpsRaw?.questions)
        ? (cpsRaw!.questions as PracticeQuestion[])
        : [];
      for (let qi = 0; qi < practiceQuestions.length; qi++) {
        const q = practiceQuestions[qi];
        const assetName =
          asString(q.solvable?.authoredName) ||
          asString(q.solvable?.componentAsset?.slug) ||
          "";
        const entry = practiceManifest[assetName];
        const moduleName = asString(entry?.data?.moduleName);
        const behavior = await extractWidgetBehavior(dom.window, moduleName);

        let solutionSteps: string[] = [];
        const solutionInteractiveAssets: string[] = [];
        const expl = q.explanation;
        if (expl && expl.__typename === "PracticeAuthoredExplanation" && Array.isArray(expl.steps)) {
          solutionSteps = expl.steps
            .map((s) => (typeof s.text === "string" ? s.text.trim() : ""))
            .filter(Boolean);
          for (const s of expl.steps) {
            const slug = s.componentAsset?.slug;
            if (slug) solutionInteractiveAssets.push(slug);
          }
        } else if (expl && expl.__typename === "PracticeSteppableInteractiveExplanation") {
          const explAssetSlug =
            expl.componentAsset?.slug || asString(expl.authoredName) || "";
          const explModuleName = asString(
            practiceManifest[explAssetSlug]?.data?.moduleName,
          );
          const explMod = explModuleName
            ? resolveElmModule(dom.window, explModuleName)
            : null;
          if (explMod && explModuleName) {
            const explInst = mountWidget(
              dom.window,
              explMod,
              explModuleName,
              "playground",
            );
            if (explInst) {
              try {
                await waitFor(
                  () => explInst.inbox.some((m) => m.tag === "SetupSucceeded"),
                  WIDGET_MOUNT_TIMEOUT_MS,
                );
                await sleep(80);
                const t = cleanDomText(explInst.node as unknown as Element);
                const template = readBankPrompt(explInst.node);
                const bankItemIds = Array.from(
                  explInst.node.querySelectorAll(
                    '[data-scene-graph-name^="b1-bank-"]',
                  ),
                )
                  .map((el) => cleanDomText(el as unknown as Element))
                  .filter(Boolean);
                let cleanSentence: string | null = null;
                if (template && template.includes("___")) {
                  const [prefix, suffix] = template.split("___") as [string, string];
                  for (const word of bankItemIds) {
                    if (t.includes(prefix + word + suffix)) {
                      cleanSentence = prefix + word + suffix;
                      break;
                    }
                  }
                  if (!cleanSentence) cleanSentence = template;
                }
                const chosen = cleanSentence || t;
                if (chosen) solutionSteps = [chosen];
              } finally {
                explInst.destroy();
              }
            }
          }
          if (explAssetSlug) solutionInteractiveAssets.push(explAssetSlug);
        }
        solutionInteractiveAssets.push(...new Set(solutionInteractiveAssets));
        if (expl && Array.isArray(expl.steps)) {
          for (const s of expl.steps) {
            const slug = s.componentAsset?.slug;
            if (slug && !solutionInteractiveAssets.includes(slug)) {
              solutionInteractiveAssets.push(slug);
            }
          }
        }

        const contextParts = [
          q.questionSubtext?.trim() ? q.questionSubtext.trim() : "",
          q.description?.trim() ? q.description.trim() : "",
          behavior.kind !== "multiple_choice" && behavior.bankPrompt
            ? `Sentence: ${behavior.bankPrompt}`
            : "",
        ].filter(Boolean);

        questions.push({
          source: "check_practice",
          id: q.id || q.slug || `${lessonSlug}-practice-${qi + 1}`,
          name: q.name || q.slug || `practice_${qi + 1}`,
          pageNumber: null,
          difficulty: null,
          kind: behavior.kind,
          prompt: q.questionText || "",
          promptContext: contextParts.length ? contextParts.join("\n") : null,
          promptInteractiveAssets: [],
          widget: { assetName, moduleName },
          options: behavior.options,
          correctOptionIndices: behavior.correctOptionIndices,
          correctAnswers: behavior.correctAnswers,
          answerVerifiedLocally: behavior.answerVerifiedLocally,
          optionDetails: behavior.optionDetails,
          solutionSteps,
          solutionText: solutionSteps.join("\n\n"),
          solutionInteractiveAssets: [...new Set(solutionInteractiveAssets)],
          widgetText:
            behavior.widgetText.length > 0 ? behavior.widgetText : null,
        });
      }
    } finally {
      dom.window.close();
    }

    const lessonProblems = questions.filter((q) => q.source === "lesson_problem").length;
    const inlineChoices = questions.filter((q) => q.source === "inline_choice").length;
    const practiceCount = questions.filter((q) => q.source === "check_practice").length;

    const practiceInfo: PracticeSetInfo | null = cpsRaw
      ? {
          id: asString(cpsRaw.id),
          slug: asString(cpsRaw.slug),
          flavor: asString(cpsRaw.flavor),
          versionInfo: cpsRaw.versionInfo ?? null,
          context: cpsRaw.context ?? null,
          cdnUrlBase: practiceCdnUrl ? stripQuery(practiceCdnUrl) : null,
          questionCount: Array.isArray(cpsRaw.questions) ? cpsRaw.questions.length : 0,
        }
      : null;

    return {
      chapterIndex: chapter.chapterIndex,
      chapterSlug: chapter.slug,
      chapterName: chapter.name,
      chapterLessonIndex,
      lessonIndex: globalLessonIndex,
      lessonSlug,
      title,
      url: pageRes.url,
      description: asString(lesson.description),
      versionName: asString(lesson.versionName),
      versionId: asString(lesson.versionId),
      lessonContent,
      questions,
      questionCounts: {
        total: questions.length,
        lessonProblems,
        inlineChoices,
        practiceQuestions: practiceCount,
        multipleChoice: questions.filter((q) => q.kind === "multiple_choice").length,
        wordBank: questions.filter((q) => q.kind === "word_bank").length,
        interactive: questions.filter((q) => q.kind === "interactive").length,
      },
      checkPracticeSet: practiceInfo,
      widgets: {
        assetBundleUrlBase: assetBundleUrl ? stripQuery(assetBundleUrl) : null,
        universeCommit: asString(lessonBundle?.universeCommit),
        universeState: asString(lessonBundle?.universeState),
        packageUniverseHash: asString(lessonBundle?.packageUniverseHash),
        interactivesManifest: lessonManifest,
        practiceInteractivesManifest: practiceManifest,
        bundleError,
      },
    };
  }

  async getAllLessons(): Promise<CourseResult> {
    const chapters = await this.getCourseChapters();
    const totalNodes = chapters.reduce((sum, c) => sum + c.nodes.length, 0);
    this.log(
      `Found ${chapters.length} chapters and ${totalNodes} lessons. Fetching sequentially with >=${this.requestDelayMs} ms between HTTP requests.`,
    );

    const lessons: LessonResult[] = [];
    let globalIdx = 0;
    for (const chapter of chapters) {
      for (let i = 0; i < chapter.nodes.length; i++) {
        globalIdx++;
        const node = chapter.nodes[i];
        const lesson = await this.fetchLesson(chapter, node, i + 1, globalIdx);
        lessons.push(lesson);
      }
    }

    const allQuestions = lessons.flatMap((l) => l.questions);
    const totals: CourseTotals = {
      lessons: lessons.length,
      questions: allQuestions.length,
      lessonProblems: allQuestions.filter((q) => q.source === "lesson_problem").length,
      inlineChoices: allQuestions.filter((q) => q.source === "inline_choice").length,
      practiceQuestions: allQuestions.filter((q) => q.source === "check_practice").length,
      multipleChoice: allQuestions.filter((q) => q.kind === "multiple_choice").length,
      multipleChoiceVerified: allQuestions.filter(
        (q) => q.kind === "multiple_choice" && q.answerVerifiedLocally,
      ).length,
      wordBank: allQuestions.filter((q) => q.kind === "word_bank").length,
      wordBankVerified: allQuestions.filter(
        (q) => q.kind === "word_bank" && q.answerVerifiedLocally,
      ).length,
      interactive: allQuestions.filter((q) => q.kind === "interactive").length,
    };

    const chapterSummaries: ChapterSummary[] = chapters.map((c) => ({
      chapterIndex: c.chapterIndex,
      slug: c.slug,
      name: c.name,
      lessonCount: c.nodes.length,
    }));

    const bundleErrors = lessons.filter((l) => l.widgets.bundleError !== null).length;
    this.log(
      `Done: ${lessons.length} lessons, ${allQuestions.length} questions total ` +
        `(${totals.multipleChoice} MCQ (${totals.multipleChoiceVerified} verified); ` +
        `${totals.wordBank} word-bank (${totals.wordBankVerified} verified); ${totals.interactive} other interactive; ${totals.inlineChoices} inline choice).` +
        (bundleErrors ? ` WARNING: ${bundleErrors} lessons had widget bundle errors.` : ""),
    );

    return {
      courseSlug: COURSE_SLUG,
      courseTitle: "How AI Works",
      courseUrl: COURSE_URL,
      fetchedAt: new Date().toISOString(),
      chapterCount: chapters.length,
      lessonCount: lessons.length,
      chapters: chapterSummaries,
      totals,
      lessons,
    };
  }
}

// ---------------------------------------------------------------------------
// CLI entry point
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const here = path.dirname(fileURLToPath(import.meta.url));
  loadDotEnv(path.join(here, ".env"));

  const client = new BrilliantClient();
  const result = await client.getAllLessons();

  // Print result JSON only to stdout, once, on success.
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  // Explicit exit so no leftover timer handles can keep the process open.
  process.exit(0);
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : "";
const thisPath = path.resolve(fileURLToPath(import.meta.url));
if (invokedPath === thisPath) {
  main().catch((err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(`Fatal error: ${message}\n`);
    process.exit(1);
  });
}
