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
      imageUrl: meta?.imageUrl ?? null,
      section: meta?.section ?? 'OTHER',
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
