/**
 * Brilliant.org 74-kurslik arxiv API'si (read-only).
 *
 * `docs/brilliant-api/all-courses/` (~3.4 GB) `public/` ichiga qo'yilmaydi —
 * aks holda Vercel/APK build'iga sig'maydi.
 *
 * Manba tanlash tartibi:
 *  1) Lokal dev: diskda `docs/brilliant-api/all-courses/` mavjud bo'lsa to'g'ridan-to'g'ri uzatadi.
 *  2) Production / server: Cloudflare R2 (`brilliant-v1/...json.gz`) dan on-demand o'qiydi;
 *     `Accept-Encoding: gzip` bo'lsa tayyor gzip buffer'ni CPU sarflamasdan uzatadi,
 *     bo'lmasa `gunzipSync` fallback qaytaradi.
 */
import fs from 'node:fs'
import path from 'node:path'
import { gunzipSync } from 'node:zlib'
import { Router, type Request, type Response } from 'express'
import { z } from 'zod'
import { config } from '../../config'
import { AppError, wrap } from '../../middleware/error-handler'
import { identityKey, rateLimit } from '../../middleware/rate-limiter'
import { validate } from '../../middleware/validate'
import { R2StorageProvider } from '../storage/r2-client'
import {
  BRILLIANT_R2_PREFIX,
  DEFAULT_ARCHIVE_ROOT,
  SLUG_RE,
  buildLocalCatalogIndex,
  type CatalogCourseFull,
  type CatalogIndexPayload,
} from './brilliant-catalog'

export { BRILLIANT_R2_PREFIX, buildLocalCatalogIndex }
export type { CatalogCourseFull, CatalogIndexPayload }

const CourseParams = z.object({
  courseSlug: z.string().min(1).max(160).regex(SLUG_RE),
})

const LessonParams = z.object({
  courseSlug: z.string().min(1).max(160).regex(SLUG_RE),
  lessonSlug: z.string().min(1).max(200).regex(SLUG_RE),
})

const MEDIA_CATEGORIES = ['videos', 'showcase', 'images', 'narration'] as const
type MediaCategory = (typeof MEDIA_CATEGORIES)[number]

const MEDIA_MIME_BY_EXT: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.riv': 'application/octet-stream',
}

const LOCAL_DESKTOP_MEDIA_DIRS: Record<MediaCategory, string> = {
  videos: 'C:\\Users\\PC\\Desktop\\Brilliant_Videos\\_next\\static\\media',
  showcase: 'D:\\Desktop\\brilliant_videos',
  images: 'C:\\Users\\PC\\Desktop\\Brilliant_All_Images',
  narration: 'C:\\Users\\PC\\Desktop\\Brilliant_Audio\\sounds\\nux-narration',
}

interface CatalogCache {
  courses: CatalogCourseFull[]
  bySlug: Map<string, CatalogCourseFull>
  totalLessons: number
  totalAvailableLessons: number
}

export interface BrilliantR2Reader {
  getObject(key: string): Promise<Buffer | null>
}

export interface BrilliantRouterDeps {
  /** Override R2 reader (e.g. unit tests) */
  r2?: BrilliantR2Reader | null
  /** Override local archive root (e.g. set to non-existent dir in tests to exercise R2 path) */
  archiveRoot?: string
}

function toCache(payload: CatalogIndexPayload): CatalogCache {
  const bySlug = new Map<string, CatalogCourseFull>()
  for (const c of payload.courses) bySlug.set(c.slug, c)
  return {
    courses: payload.courses,
    bySlug,
    totalLessons: payload.totalLessons,
    totalAvailableLessons: payload.totalAvailableLessons,
  }
}

function makeR2Provider(bucket: string): BrilliantR2Reader {
  return new R2StorageProvider({
    accountId: config.r2.accountId!,
    accessKeyId: config.r2.accessKeyId!,
    secretAccessKey: config.r2.secretAccessKey!,
    bucket,
    publicUrl: config.r2.publicUrl,
  })
}

function getDefaultR2Reader(): BrilliantR2Reader | null {
  if (!config.brilliant.isConfigured) return null
  const primary = makeR2Provider(config.brilliant.bucket)
  if (config.brilliant.bucket === config.brilliant.fallbackBucket) return primary

  // Agar Vercel'dagi CLOUDFLARE_R2_BUCKET boshqa bucket'ga qaragan bo'lsa,
  // 404 bo'lganda avtomatik 'kivvi-library' bucket'idan ham tekshiramiz.
  const fallback = makeR2Provider(config.brilliant.fallbackBucket)
  let preferred: BrilliantR2Reader | null = null
  return {
    async getObject(key: string): Promise<Buffer | null> {
      if (preferred) return preferred.getObject(key)
      const hitPrimary = await primary.getObject(key)
      if (hitPrimary) {
        preferred = primary
        return hitPrimary
      }
      const hitFallback = await fallback.getObject(key)
      if (hitFallback) {
        preferred = fallback
        return hitFallback
      }
      return null
    },
  }
}

function sendGzippedJson(req: Request, res: Response, gzBuf: Buffer, cacheControl: string): void {
  const acceptEncoding = String(req.headers['accept-encoding'] ?? '')
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', cacheControl)
  res.setHeader('Vary', 'Accept-Encoding')

  if (/\bgzip\b/i.test(acceptEncoding)) {
    res.setHeader('Content-Encoding', 'gzip')
    res.send(gzBuf)
    return
  }

  res.send(gunzipSync(gzBuf))
}

export function createBrilliantRouter(deps: BrilliantRouterDeps = {}) {
  const router = Router()
  const archiveRoot = deps.archiveRoot ?? DEFAULT_ARCHIVE_ROOT
  const allCoursesDir = path.join(archiveRoot, 'all-courses')

  let catalogCache: CatalogCache | null = null
  let r2Client: BrilliantR2Reader | null | undefined = deps.r2

  function getR2(): BrilliantR2Reader | null {
    if (r2Client === undefined) r2Client = getDefaultR2Reader()
    return r2Client
  }

  async function loadCatalog(): Promise<CatalogCache> {
    if (catalogCache) return catalogCache

    // 1. Lokal disk (dev / lokal arxiv)
    const local = buildLocalCatalogIndex(archiveRoot)
    if (local) {
      catalogCache = toCache(local)
      return catalogCache
    }

    // 2. Cloudflare R2 (production)
    const r2 = getR2()
    if (!r2) {
      throw new AppError(503, 'brilliant_r2_not_configured')
    }
    const gz = await r2.getObject(`${BRILLIANT_R2_PREFIX}/catalog-index.json.gz`)
    if (gz) {
      const parsed = JSON.parse(gunzipSync(gz).toString('utf8')) as CatalogIndexPayload
      catalogCache = toCache(parsed)
      return catalogCache
    }

    throw new AppError(404, 'brilliant_catalog_not_found')
  }

  function resolveSafeFile(courseSlug: string, subdir: 'lessons' | 'widget-bundles', filename: string): string {
    const target = path.resolve(allCoursesDir, courseSlug, subdir, filename)
    const rel = path.relative(allCoursesDir, target)
    if (rel.startsWith('..') || path.isAbsolute(rel)) {
      throw new AppError(400, 'invalid_path')
    }
    return target
  }

  router.get('/brilliant/catalog', wrap(async (_req, res) => {
    const data = await loadCatalog()
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800')
    res.json({
      totalCourses: data.courses.length,
      totalLessons: data.totalLessons,
      totalAvailableLessons: data.totalAvailableLessons,
      courses: data.courses.map((c) => ({
        slug: c.slug,
        title: c.title,
        description: c.description,
        imageUrl: c.imageUrl,
        section: c.section,
        chaptersCount: c.chaptersCount,
        lessonsCount: c.lessonsCount,
        availableLessonsCount: c.availableLessonsCount,
      })),
    })
  }))

  router.get('/brilliant/courses/:courseSlug', validate({ params: CourseParams }), wrap(async (req, res) => {
    const { courseSlug } = req.params as z.infer<typeof CourseParams>
    const data = await loadCatalog()
    const course = data.bySlug.get(courseSlug)
    if (!course) throw new AppError(404, 'brilliant_course_not_found')
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800')
    res.json(course)
  }))

  router.get('/brilliant/courses/:courseSlug/lessons/:lessonSlug', validate({ params: LessonParams }), wrap(async (req, res) => {
    const { courseSlug, lessonSlug } = req.params as z.infer<typeof LessonParams>
    const filePath = resolveSafeFile(courseSlug, 'lessons', `${lessonSlug}.json`)
    if (fs.existsSync(filePath)) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('Cache-Control', 'public, max-age=3600')
      res.sendFile(filePath)
      return
    }

    const r2 = getR2()
    if (r2) {
      const gz = await r2.getObject(`${BRILLIANT_R2_PREFIX}/courses/${courseSlug}/lessons/${lessonSlug}.json.gz`)
      if (gz) {
        sendGzippedJson(req, res, gz, 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000, immutable')
        return
      }
    }

    throw new AppError(404, 'brilliant_lesson_not_found')
  }))

  const bundleLimit = rateLimit({ maxPerMinute: 30, keyFn: identityKey })

  router.get('/brilliant/courses/:courseSlug/bundles/:lessonSlug', bundleLimit, validate({ params: LessonParams }), wrap(async (req, res) => {
    const { courseSlug, lessonSlug } = req.params as z.infer<typeof LessonParams>
    const regularPath = resolveSafeFile(courseSlug, 'widget-bundles', `${lessonSlug}.json`)
    const practicePath = resolveSafeFile(courseSlug, 'widget-bundles', `${lessonSlug}.practice.json`)
    const filePath = fs.existsSync(regularPath)
      ? regularPath
      : fs.existsSync(practicePath)
        ? practicePath
        : null
    if (filePath) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('Cache-Control', 'public, max-age=3600')
      res.sendFile(filePath)
      return
    }

    const r2 = getR2()
    if (r2) {
      const gz = await r2.getObject(`${BRILLIANT_R2_PREFIX}/courses/${courseSlug}/bundles/${lessonSlug}.json.gz`)
      if (gz) {
        sendGzippedJson(req, res, gz, 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000, immutable')
        return
      }
    }

    throw new AppError(404, 'brilliant_bundle_not_found')
  }))

  router.get('/brilliant/media-manifest', wrap(async (req, res) => {
    const localManifest = path.resolve(process.cwd(), 'public', 'brilliant', 'media-manifest.json')
    if (fs.existsSync(localManifest)) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400')
      res.sendFile(localManifest)
      return
    }
    const r2 = getR2()
    if (r2) {
      const gz = await r2.getObject(`${BRILLIANT_R2_PREFIX}/media-manifest.json.gz`)
      if (gz) {
        sendGzippedJson(req, res, gz, 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800')
        return
      }
    }
    throw new AppError(404, 'brilliant_media_manifest_not_found')
  }))

  router.get('/brilliant/media/:category/*relPath', wrap(async (req, res) => {
    const category = req.params.category as MediaCategory
    if (!MEDIA_CATEGORIES.includes(category)) {
      throw new AppError(400, 'invalid_media_category')
    }
    const rawParam = (req.params as Record<string, unknown>).relPath
    const segments = (Array.isArray(rawParam) ? rawParam.map(String) : String(rawParam ?? '').split('/')).filter(Boolean)
    if (
      segments.length === 0 ||
      segments.length > 5 ||
      segments.some((seg) => seg === '.' || seg === '..' || !/^[a-z0-9._-]+$/i.test(seg))
    ) {
      throw new AppError(400, 'invalid_media_path')
    }
    const ext = path.extname(segments[segments.length - 1]).toLowerCase()
    const mime = MEDIA_MIME_BY_EXT[ext]
    if (!mime) {
      throw new AppError(400, 'unsupported_media_type')
    }
    const cleanRel = segments.join('/')

    const localRoot = LOCAL_DESKTOP_MEDIA_DIRS[category]
    if (localRoot && fs.existsSync(localRoot)) {
      const localTarget = path.resolve(localRoot, ...segments)
      const rel = path.relative(localRoot, localTarget)
      if (!rel.startsWith('..') && !path.isAbsolute(rel) && fs.existsSync(localTarget)) {
        res.setHeader('Content-Type', mime)
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        res.sendFile(localTarget)
        return
      }
    }

    const r2 = getR2()
    if (r2) {
      const buf = await r2.getObject(`${BRILLIANT_R2_PREFIX}/media/${category}/${cleanRel}`)
      if (buf) {
        res.setHeader('Content-Type', mime)
        res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable')
        res.send(buf)
        return
      }
    }

    throw new AppError(404, 'brilliant_media_not_found')
  }))

  return router
}

export default createBrilliantRouter()
