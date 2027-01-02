import fs from 'node:fs'
import path from 'node:path'
import { describe, it, expect, vi } from 'vitest'
import { gzipSync } from 'node:zlib'
import express from 'express'
import request from 'supertest'
import brilliantRouter, {
  BRILLIANT_R2_PREFIX,
  createBrilliantRouter,
  type BrilliantR2Reader,
  type CatalogIndexPayload,
} from '../../../server/modules/brilliant/brilliant.router'
import { errorHandler } from '../../../server/middleware/error-handler'

const HAS_LOCAL_ARCHIVE = fs.existsSync(
  path.resolve(process.cwd(), 'docs', 'brilliant-api', 'all-courses', 'basic-math', 'lessons'),
)

function makeTestApp(router = brilliantRouter) {
  const app = express()
  app.use('/api', router)
  app.use(errorHandler)
  return app
}

describe.skipIf(!HAS_LOCAL_ARCHIVE)('brilliant archive router (local disk)', () => {
  it('returns the 74-course catalog with availability counts', async () => {
    const res = await request(makeTestApp()).get('/api/brilliant/catalog')
    expect(res.status).toBe(200)
    expect(res.body.totalCourses).toBeGreaterThanOrEqual(70)
    expect(res.body.totalAvailableLessons).toBeGreaterThan(3000)
    expect(Array.isArray(res.body.courses)).toBe(true)
    const first = res.body.courses[0]
    expect(first).toHaveProperty('slug')
    expect(first).toHaveProperty('chaptersCount')
    expect(first).toHaveProperty('availableLessonsCount')
  })

  it('returns course chapters, lesson JSON, and widget bundle for basic-math', async () => {
    const app = makeTestApp()
    const courseRes = await request(app).get('/api/brilliant/courses/basic-math')
    expect(courseRes.status).toBe(200)
    expect(courseRes.body.slug).toBe('basic-math')
    expect(courseRes.body.chapters.length).toBeGreaterThan(0)

    const firstAvail = courseRes.body.chapters
      .flatMap((c: { lessons: Array<{ slug: string; available: boolean }> }) => c.lessons)
      .find((l: { available: boolean }) => l.available)
    expect(firstAvail).toBeDefined()

    const lessonRes = await request(app).get(`/api/brilliant/courses/basic-math/lessons/${firstAvail.slug}`)
    expect(lessonRes.status).toBe(200)
    expect(lessonRes.body.slug).toBeDefined()

    const bundleRes = await request(app).get(`/api/brilliant/courses/basic-math/bundles/${firstAvail.slug}`)
    expect(bundleRes.status).toBe(200)
    expect(bundleRes.body).toHaveProperty('interactivesManifest')
  })
})

describe('brilliant archive router (R2 gzip fallback & validation)', () => {
  const mockIndex: CatalogIndexPayload = {
    generatedAt: '2027-01-02T00:00:00.000Z',
    totalCourses: 1,
    totalLessons: 1,
    totalAvailableLessons: 1,
    courses: [
      {
        slug: 'basic-math',
        title: 'Basic Math',
        description: 'Foundations',
        imageUrl: null,
        section: 'MATH',
        chaptersCount: 1,
        lessonsCount: 1,
        availableLessonsCount: 1,
        chapters: [
          {
            slug: 'ch-1',
            name: 'Chapter 1',
            descriptionBullets: [],
            lessons: [{ slug: 'intro-1', title: 'Intro 1', type: 'GameboardLessonNode', available: true }],
          },
        ],
      },
    ],
  }

  const objects = new Map<string, Buffer>([
    [`${BRILLIANT_R2_PREFIX}/catalog-index.json.gz`, gzipSync(Buffer.from(JSON.stringify(mockIndex), 'utf8'))],
    [
      `${BRILLIANT_R2_PREFIX}/courses/basic-math/lessons/intro-1.json.gz`,
      gzipSync(Buffer.from(JSON.stringify({ slug: 'intro-1', lesson: { title: 'Intro 1' }, lessonContent: { pages: [] } }), 'utf8')),
    ],
    [
      `${BRILLIANT_R2_PREFIX}/courses/basic-math/bundles/intro-1.json.gz`,
      gzipSync(Buffer.from(JSON.stringify({ compiledJs: 'window.Elm={};', interactivesManifest: {} }), 'utf8')),
    ],
  ])

  it('serves catalog, gzipped lessons, and gunzipped fallback from R2 when local archive is absent', async () => {
    const getObject = vi.fn(async (key: string) => objects.get(key) ?? null)
    const mockR2: BrilliantR2Reader = { getObject }
    const router = createBrilliantRouter({
      archiveRoot: '/non-existent-brilliant-archive-path',
      r2: mockR2,
    })
    const app = makeTestApp(router)

    const cat1 = await request(app).get('/api/brilliant/catalog')
    expect(cat1.status).toBe(200)
    expect(cat1.body.totalCourses).toBe(1)
    expect(cat1.body.courses[0].slug).toBe('basic-math')

    // Second catalog/course call uses in-memory cache (does not re-fetch catalog-index)
    const courseRes = await request(app).get('/api/brilliant/courses/basic-math')
    expect(courseRes.status).toBe(200)
    expect(courseRes.body.chapters[0].lessons[0].slug).toBe('intro-1')
    expect(getObject).toHaveBeenCalledTimes(1)

    // Gzip-capable client receives Content-Encoding: gzip directly
    const lessonGz = await request(app)
      .get('/api/brilliant/courses/basic-math/lessons/intro-1')
      .set('Accept-Encoding', 'gzip')
    expect(lessonGz.status).toBe(200)
    expect(lessonGz.headers['content-encoding']).toBe('gzip')
    expect(lessonGz.body.slug).toBe('intro-1')

    // Non-gzip client receives gunzipped JSON without Content-Encoding: gzip
    const bundlePlain = await request(app)
      .get('/api/brilliant/courses/basic-math/bundles/intro-1')
      .set('Accept-Encoding', 'identity')
    expect(bundlePlain.status).toBe(200)
    expect(bundlePlain.headers['content-encoding']).toBeUndefined()
    expect(bundlePlain.body).toHaveProperty('interactivesManifest')

    // Missing R2 key returns 404
    const notFound = await request(app).get('/api/brilliant/courses/basic-math/lessons/missing-slug')
    expect(notFound.status).toBe(404)
  })

  it('rejects invalid slugs and unknown courses cleanly', async () => {
    const mockR2: BrilliantR2Reader = { getObject: vi.fn(async (key: string) => objects.get(key) ?? null) }
    const router = createBrilliantRouter({
      archiveRoot: '/non-existent-brilliant-archive-path',
      r2: mockR2,
    })
    const app = makeTestApp(router)

    const bad = await request(app).get('/api/brilliant/courses/..%2F..%2Fetc/lessons/passwd')
    expect(bad.status).toBe(400)

    const missing = await request(app).get('/api/brilliant/courses/non-existent-course-xyz')
    expect(missing.status).toBe(404)

    const badMedia = await request(app).get('/api/brilliant/media/unknown/test.mp4')
    expect(badMedia.status).toBe(400)
  })
})
