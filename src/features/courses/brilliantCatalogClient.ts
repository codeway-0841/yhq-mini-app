import { config } from '../../shared/config'

export interface BrilliantCatalogLesson {
  slug: string
  title: string
  type: string
  available: boolean
}

export interface BrilliantCatalogChapter {
  slug: string
  name: string
  descriptionBullets?: string[]
  lessons: BrilliantCatalogLesson[]
}

export interface BrilliantCatalogCourseFull {
  slug: string
  title: string
  description: string
  imageUrl: string | null
  section: string
  chaptersCount: number
  lessonsCount: number
  availableLessonsCount: number
  chapters?: BrilliantCatalogChapter[]
}

export interface BrilliantCatalogIndex {
  totalCourses: number
  totalLessons: number
  totalAvailableLessons: number
  courses: BrilliantCatalogCourseFull[]
}

let memoryIndex: BrilliantCatalogIndex | null = null
let inFlightIndex: Promise<BrilliantCatalogIndex> | null = null
const courseDetailMap = new Map<string, BrilliantCatalogCourseFull>()

export function peekBrilliantCatalog(): BrilliantCatalogIndex | null {
  return memoryIndex
}

export function peekBrilliantCourseDetail(courseSlug: string): BrilliantCatalogCourseFull | null {
  return courseDetailMap.get(courseSlug) ?? null
}

/**
 * 74 kurs katalogi va boblar ro'yxatini statik CDN fayldan (`/brilliant/catalog-index.json`, ~94 KB gz)
 * bir marta yuklaydi — Vercel Serverless cold-start va R2 kutishini 0 ms ga tushiradi.
 * Statik fayl topilmasa avtomatik `/api/brilliant/catalog` ga qaytadi.
 */
export function fetchBrilliantCatalog(): Promise<BrilliantCatalogIndex> {
  if (memoryIndex) return Promise.resolve(memoryIndex)
  if (inFlightIndex) return inFlightIndex

  inFlightIndex = (async () => {
    try {
      const staticRes = await fetch('/brilliant/catalog-index.json')
      if (staticRes.ok) {
        const parsed = (await staticRes.json()) as BrilliantCatalogIndex
        if (parsed && Array.isArray(parsed.courses) && parsed.courses.length > 0) {
          memoryIndex = parsed
          for (const c of parsed.courses) {
            if (Array.isArray(c.chapters)) courseDetailMap.set(c.slug, c)
          }
          return parsed
        }
      }
    } catch {
      // fall through to API
    }

    const apiRes = await fetch(`${config.apiBaseUrl}/brilliant/catalog`)
    if (!apiRes.ok) throw new Error(`HTTP ${apiRes.status}`)
    const fallback = (await apiRes.json()) as BrilliantCatalogIndex
    memoryIndex = fallback
    return fallback
  })().finally(() => {
    inFlightIndex = null
  })

  return inFlightIndex
}

export async function fetchBrilliantCourseDetail(courseSlug: string): Promise<BrilliantCatalogCourseFull> {
  const cached = courseDetailMap.get(courseSlug)
  if (cached && Array.isArray(cached.chapters)) return cached

  try {
    await fetchBrilliantCatalog()
    const fromStatic = courseDetailMap.get(courseSlug)
    if (fromStatic && Array.isArray(fromStatic.chapters)) return fromStatic
  } catch {
    // fall through to direct course endpoint
  }

  const resp = await fetch(`${config.apiBaseUrl}/brilliant/courses/${encodeURIComponent(courseSlug)}`)
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
  const detail = (await resp.json()) as BrilliantCatalogCourseFull
  courseDetailMap.set(courseSlug, detail)
  return detail
}
