/**
 * Pure filesystem catalog-index builder for the Brilliant.org archive.
 * Shared by `brilliant.router.ts` and `scripts/upload-brilliant-r2.ts`
 * without pulling in Express or `server/config` env validation.
 */
import fs from 'node:fs'
import path from 'node:path'

export const BRILLIANT_R2_PREFIX = 'brilliant-v1'
export const SLUG_RE = /^[a-z0-9][a-z0-9_-]*$/i
export const DEFAULT_ARCHIVE_ROOT = path.resolve(process.cwd(), 'docs', 'brilliant-api')

interface RawLessonNode {
  type?: string
  nodeKey?: string
  slug?: string | null
  title?: string
  contentUrl?: string | null
}

interface RawChapter {
  slug: string
  name: string
  descriptionBullets?: string[]
  lessons: RawLessonNode[]
}

interface RawCourse {
  id: string
  slug: string
  title: string
  description?: string | null
  longDescription?: string | null
  lessonCount?: number
  exerciseCount?: number
  archived?: boolean
  chapters: RawChapter[]
}

export interface CatalogLessonItem {
  slug: string
  title: string
  type: string
  available: boolean
}

export interface CatalogChapterItem {
  slug: string
  name: string
  descriptionBullets: string[]
  lessons: CatalogLessonItem[]
}

export interface CatalogCourseFull {
  slug: string
  title: string
  description: string
  imageUrl: string | null
  section: string
  chaptersCount: number
  lessonsCount: number
  availableLessonsCount: number
  chapters: CatalogChapterItem[]
}

export interface CatalogIndexPayload {
  generatedAt: string
  totalCourses: number
  totalLessons: number
  totalAvailableLessons: number
  courses: CatalogCourseFull[]
}

const NAMED_COURSE_ICONS: Record<string, string> = {
  'how-llms-work': '/brilliant/courses/topic-ai.png',
  'intro-neural-networks': '/brilliant/courses/topic-neural.png',
  'clustering--classification': '/brilliant/courses/path-data.png',
  'circuits': '/brilliant/courses/topic-circuits.png',
  'digital-circuits': '/brilliant/courses/topic-circuits.png',
  'thinking-in-code': '/brilliant/courses/topic-code.png',
  'creative-coding': '/brilliant/courses/topic-code.png',
  'coordinate-geometry': '/brilliant/courses/topic-coord-geom.png',
  'coordinate-plane': '/brilliant/courses/topic-coord-plane.png',
  'polar-coordinate-plane': '/brilliant/courses/topic-coord-plane.png',
  'equations-and-curves': '/brilliant/courses/topic-equations.png',
  'exponents-and-radicals': '/brilliant/courses/topic-exponents.png',
  'exponential-functions': '/brilliant/courses/topic-exponents.png',
  'math-fundamentals': '/brilliant/courses/topic-fractions.png',
  'introduction-to-functions': '/brilliant/courses/topic-functions.png',
  'geometry-fundamentals': '/brilliant/courses/topic-geometry.png',
  'basic-2d-geometry': '/brilliant/courses/topic-geometry.png',
  'limits': '/brilliant/courses/topic-limits.png',
  'linear-expressions-and-equations': '/brilliant/courses/topic-linear-eq.png',
  'pre-algebra': '/brilliant/courses/topic-linear-eq.png',
  'linear-functions': '/brilliant/courses/topic-linear-rel.png',
  'linear-systems': '/brilliant/courses/topic-linear-rel.png',
  'logic-deduction': '/brilliant/courses/topic-logic.png',
  'grid-logic': '/brilliant/courses/topic-logic.png',
  'logical-languages': '/brilliant/courses/topic-logic.png',
  'matrices': '/brilliant/courses/topic-matrices.png',
  'lin-alg': '/brilliant/courses/topic-matrices.png',
  'negative-numbers': '/brilliant/courses/topic-negatives.png',
  'percentages': '/brilliant/courses/topic-percents.png',
  'proportional-relationships': '/brilliant/courses/topic-proportions.png',
  'quadratics': '/brilliant/courses/topic-quadratics.png',
  'polynomials': '/brilliant/courses/topic-quadratics.png',
  'physics-of-the-everyday': '/brilliant/courses/topic-science.png',
  'dynamics-bootcamp': '/brilliant/courses/topic-science.png',
  'special-relativity': '/brilliant/courses/topic-science.png',
  'puzzle-science': '/brilliant/courses/topic-science.png',
  'trigonometric-functions': '/brilliant/courses/topic-trig.png',
  'vectors': '/brilliant/courses/topic-vectors.png',
  'systems-of-equations': '/brilliant/courses/topic-visual-alg.png',
  'using-variables': '/brilliant/courses/topic-visual-alg.png',
}

function inferCourseSection(slug: string, explicit?: string): string {
  if (explicit && explicit !== 'OTHER') return explicit
  const s = slug.toLowerCase()
  if (
    s.includes('llm') ||
    s.includes('neural') ||
    s.includes('clustering') ||
    s.includes('visual-exploration') ||
    s.includes('explaining-variation') ||
    s.includes('probab') ||
    s.includes('uncertainty')
  ) {
    return 'DATA_SCIENCE'
  }
  if (
    s.includes('python') ||
    s.includes('code') ||
    s.includes('coding') ||
    s.includes('algorithm') ||
    s.includes('computer') ||
    s.includes('pixel-pusher') ||
    s.includes('search-fundamentals') ||
    s.includes('cryptocurrency') ||
    s.includes('quantum-computing')
  ) {
    return 'PROGRAMMING_CS'
  }
  if (
    s.includes('physics') ||
    s.includes('dynamics') ||
    s.includes('circuit') ||
    s.includes('relativity') ||
    s.includes('puzzle') ||
    s.includes('logic')
  ) {
    return 'OTHER'
  }
  return 'MATH'
}

function resolveCourseIcon(slug: string, index: number, explicitUrl?: string | null): string {
  if (NAMED_COURSE_ICONS[slug]) return NAMED_COURSE_ICONS[slug]
  if (explicitUrl) return explicitUrl
  const num = String((index % 68) + 1).padStart(2, '0')
  return `/brilliant/courses/topic-${num}.png`
}

function resolveNodeSlug(node: RawLessonNode): string | null {
  if (node.slug && SLUG_RE.test(node.slug)) return node.slug
  const url = node.contentUrl?.trim()
  if (url) {
    const last = url.replace(/\/+$/, '').split('/').pop()
    if (last && SLUG_RE.test(last)) return last
  }
  if (node.nodeKey && SLUG_RE.test(node.nodeKey)) return node.nodeKey
  return null
}

function loadTopicsMeta(topicsPath: string): Map<string, { section: string; imageUrl: string | null }> {
  const map = new Map<string, { section: string; imageUrl: string | null }>()
  if (!fs.existsSync(topicsPath)) return map
  try {
    const raw = JSON.parse(fs.readFileSync(topicsPath, 'utf8')) as {
      data?: {
        learningPaths?: Array<{
          catalogSection?: string | null
          levels?: Array<{
            courses?: Array<{ slug?: string; imageUrl?: string | null }>
          }>
        }>
        archivedCourses?: Array<{ slug?: string; imageUrl?: string | null }>
      }
    }
    for (const lp of raw.data?.learningPaths ?? []) {
      const section = lp.catalogSection || 'OTHER'
      for (const lvl of lp.levels ?? []) {
        for (const c of lvl.courses ?? []) {
          if (c.slug && !map.has(c.slug)) {
            map.set(c.slug, { section, imageUrl: c.imageUrl ?? null })
          }
        }
      }
    }
    for (const c of raw.data?.archivedCourses ?? []) {
      if (c.slug && !map.has(c.slug)) {
        map.set(c.slug, { section: 'OTHER', imageUrl: c.imageUrl ?? null })
      }
    }
  } catch {
    // optional metadata
  }
  return map
}

function getCourseDiskSets(allCoursesDir: string, courseSlug: string): { lessons: Set<string>; bundles: Set<string> } {
  const courseDir = path.join(allCoursesDir, courseSlug)
  const lessonsDir = path.join(courseDir, 'lessons')
  const bundlesDir = path.join(courseDir, 'widget-bundles')

  const lessons = new Set<string>()
  if (fs.existsSync(lessonsDir)) {
    for (const fn of fs.readdirSync(lessonsDir)) {
      if (fn.endsWith('.json')) lessons.add(fn.slice(0, -5))
    }
  }

  const bundles = new Set<string>()
  if (fs.existsSync(bundlesDir)) {
    for (const fn of fs.readdirSync(bundlesDir)) {
      if (fn.endsWith('.practice.json')) bundles.add(fn.slice(0, -14))
      else if (fn.endsWith('.json')) bundles.add(fn.slice(0, -5))
    }
  }

  return { lessons, bundles }
}

/**
 * Diskdagi `docs/brilliant-api/` dan to'liq `CatalogIndexPayload` quradi.
 */
export function buildLocalCatalogIndex(archiveRoot = DEFAULT_ARCHIVE_ROOT): CatalogIndexPayload | null {
  const catalogPath = path.join(archiveRoot, 'data', 'catalog.json')
  const topicsPath = path.join(archiveRoot, 'data', 'sample-topics-graphql.json')
  const allCoursesDir = path.join(archiveRoot, 'all-courses')
  if (!fs.existsSync(catalogPath) || !fs.existsSync(allCoursesDir)) return null

  const raw = JSON.parse(fs.readFileSync(catalogPath, 'utf8')) as { courses?: RawCourse[] }
  const topicsMeta = loadTopicsMeta(topicsPath)

  const courses: CatalogCourseFull[] = []
  let totalLessons = 0
  let totalAvailableLessons = 0

  for (const c of raw.courses ?? []) {
    if (!c.slug || !SLUG_RE.test(c.slug)) continue
    const disk = getCourseDiskSets(allCoursesDir, c.slug)
    const meta = topicsMeta.get(c.slug)

    let courseTotal = 0
    let courseAvail = 0
    const chapters: CatalogChapterItem[] = []

    for (const ch of c.chapters ?? []) {
      const chLessons: CatalogLessonItem[] = []
      for (const node of ch.lessons ?? []) {
        if (node.type === 'GameboardComingSoonNode') continue
        const slug = resolveNodeSlug(node)
        if (!slug) continue
        const available = disk.lessons.has(slug) && disk.bundles.has(slug)
        courseTotal += 1
        if (available) courseAvail += 1
        chLessons.push({
          slug,
          title: node.title || slug,
          type: node.type || 'GameboardLessonNode',
          available,
        })
      }
      if (chLessons.length > 0) {
        chapters.push({
          slug: ch.slug,
          name: ch.name,
          descriptionBullets: ch.descriptionBullets ?? [],
          lessons: chLessons,
        })
      }
    }

    totalLessons += courseTotal
    totalAvailableLessons += courseAvail

    courses.push({
      slug: c.slug,
      title: c.title,
      description: c.description || c.longDescription || '',
      imageUrl: resolveCourseIcon(c.slug, courses.length, meta?.imageUrl),
      section: inferCourseSection(c.slug, meta?.section),
      chaptersCount: chapters.length,
      lessonsCount: courseTotal,
      availableLessonsCount: courseAvail,
      chapters,
    })
  }

  return {
    generatedAt: new Date().toISOString(),
    totalCourses: courses.length,
    totalLessons,
    totalAvailableLessons,
    courses,
  }
}
