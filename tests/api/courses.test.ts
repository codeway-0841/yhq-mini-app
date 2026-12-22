import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import type { Request } from 'express'
import { createApp } from '../../server/app'
import { isPublicGet } from '../../server/middleware/auth'
import { coursesRepository } from '../../server/modules/courses/courses.repository'
import { canAccessCourse, canAccessLesson } from '../../server/modules/courses/course.access'

const app = createApp()

const SAMPLE_COURSE = {
  id: 1,
  slug: 'yhq-video-kurs',
  subjectId: 'yhq',
  titleUz: 'YHQ To‘liq Video Kurs',
  titleRu: 'Полный видеокурс ПДД',
  subtitleUz: '0 dan imtihongacha',
  subtitleRu: 'С нуля до экзамена',
  coverUrl: '/images/course-yhq.webp',
  instructorName: 'Ustoz Ali',
  accessMode: 'pro_or_paid' as const,
  priceUzs: 149_000,
  priceStars: 250,
  googlePlayProductId: 'course_yhq_video',
  sortOrder: 1,
}

const SAMPLE_DETAIL = {
  ...SAMPLE_COURSE,
  modules: [
    {
      id: 10,
      titleUz: '1-modul: Asoslar',
      titleRu: 'Модуль 1: Основы',
      sortOrder: 1,
      lessons: [
        {
          id: 101,
          moduleId: 10,
          titleUz: 'Kirish (Bepul)',
          titleRu: 'Введение (Бесплатно)',
          lessonType: 'video' as const,
          isFreePreview: true,
          durationSec: 420,
          sortOrder: 1,
        },
        {
          id: 102,
          moduleId: 10,
          titleUz: 'Chorrahalar',
          titleRu: 'Перекрёстки',
          lessonType: 'video' as const,
          isFreePreview: false,
          durationSec: 900,
          sortOrder: 2,
        },
      ],
    },
  ],
}

const DEV_TG_HEADER =
  'user=' + encodeURIComponent(JSON.stringify({ id: 777001, first_name: 'Test' })) + '&hash=dev'

describe('Course access matrix (unit)', () => {
  it('enforces free, pro, paid, pro_or_paid and free preview rules', () => {
    expect(canAccessCourse('free', { hasPro: false, hasEntitlement: false })).toBe(true)
    expect(canAccessCourse('pro', { hasPro: false, hasEntitlement: true })).toBe(false)
    expect(canAccessCourse('pro', { hasPro: true, hasEntitlement: false })).toBe(true)
    expect(canAccessCourse('paid', { hasPro: true, hasEntitlement: false })).toBe(false)
    expect(canAccessCourse('paid', { hasPro: false, hasEntitlement: true })).toBe(true)
    expect(canAccessCourse('pro_or_paid', { hasPro: true, hasEntitlement: false })).toBe(true)
    expect(canAccessCourse('pro_or_paid', { hasPro: false, hasEntitlement: true })).toBe(true)
    expect(canAccessCourse('pro_or_paid', { hasPro: false, hasEntitlement: false })).toBe(false)
    expect(canAccessLesson('paid', true, { hasPro: false, hasEntitlement: false })).toBe(true)
  })
})

describe('Courses API Endpoints & Trust Boundary', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('keeps /courses public GET and /me/courses private (fail-closed)', () => {
    const req = (method: string, path: string): Request => ({ method, path }) as unknown as Request
    expect(isPublicGet(req('GET', '/courses'))).toBe(true)
    expect(isPublicGet(req('GET', '/courses/yhq-video-kurs'))).toBe(true)
    expect(isPublicGet(req('GET', '/me/courses'))).toBe(false)
    expect(isPublicGet(req('GET', '/me/courses/yhq-video-kurs/lessons/102/access'))).toBe(false)
  })

  it('GET /api/courses returns published catalog with public cache header', async () => {
    vi.spyOn(coursesRepository, 'listPublished').mockResolvedValue([SAMPLE_COURSE])

    const res = await request(app).get('/api/courses?subject=yhq')
    expect(res.status).toBe(200)
    expect(res.headers['cache-control']).toContain('public')
    expect(res.body).toHaveLength(1)
    expect(res.body[0].slug).toBe('yhq-video-kurs')
  })

  it('GET /api/courses/:slug returns modules & lessons without videoProviderId', async () => {
    vi.spyOn(coursesRepository, 'findPublishedBySlug').mockResolvedValue(SAMPLE_DETAIL)

    const res = await request(app).get('/api/courses/yhq-video-kurs')
    expect(res.status).toBe(200)
    expect(res.body.modules[0].lessons[0]).not.toHaveProperty('videoProviderId')
    expect(res.body.modules[0].lessons[0]).not.toHaveProperty('videoProvider')
  })

  it('GET /api/courses/:slug rejects malformed slug with 400', async () => {
    const res = await request(app).get('/api/courses/INVALID_SLUG!!')
    expect(res.status).toBe(400)
  })

  it('GET /api/me/courses requires authentication (401 without userId) and sets private/no-store', async () => {
    const unauth = await request(app).get('/api/me/courses')
    expect(unauth.status).toBe(401)
    expect(unauth.headers['cache-control']).toBe('private, no-store')
  })

  it('GET /api/me/courses/:slug/lessons/:id/access blocks locked lesson with 403', async () => {
    vi.spyOn(coursesRepository, 'findPublishedLesson').mockResolvedValue({
      courseId: 1,
      courseSlug: 'yhq-video-kurs',
      accessMode: 'paid',
      lessonId: 102,
      lessonType: 'video',
      isFreePreview: false,
      durationSec: 900,
      videoProvider: 'bunny',
      videoProviderId: 'secret-guid-123',
      interactiveRef: null,
      quizTopicId: null,
      liveRoomId: null,
    })
    vi.spyOn(coursesRepository, 'hasActivePro').mockResolvedValue(false)
    vi.spyOn(coursesRepository, 'hasEntitlement').mockResolvedValue(false)

    const res = await request(app)
      .get('/api/me/courses/yhq-video-kurs/lessons/102/access')
      .set('x-telegram-init-data', DEV_TG_HEADER)

    expect(res.status).toBe(403)
    expect(res.headers['cache-control']).toBe('private, no-store')
  })

  it('GET /api/me/courses/:slug/lessons/:id/access allows free preview and omits raw videoProviderId', async () => {
    vi.spyOn(coursesRepository, 'findPublishedLesson').mockResolvedValue({
      courseId: 1,
      courseSlug: 'yhq-video-kurs',
      accessMode: 'paid',
      lessonId: 101,
      lessonType: 'video',
      isFreePreview: true,
      durationSec: 420,
      videoProvider: 'bunny',
      videoProviderId: 'secret-guid-101',
      interactiveRef: null,
      quizTopicId: null,
      liveRoomId: null,
    })

    const res = await request(app)
      .get('/api/me/courses/yhq-video-kurs/lessons/101/access')
      .set('x-telegram-init-data', DEV_TG_HEADER)

    expect(res.status).toBe(200)
    expect(res.headers['cache-control']).toBe('private, no-store')
    expect(res.body.granted).toBe(true)
    expect(res.body.videoReady).toBe(true)
    expect(res.body).not.toHaveProperty('videoProviderId')
  })

  it('PUT /api/me/courses/lessons/:id/progress blocks locked lesson (403) and saves when entitled (200)', async () => {
    vi.spyOn(coursesRepository, 'findPublishedLessonById').mockResolvedValue({
      courseId: 1,
      accessMode: 'paid',
      lessonId: 102,
      isFreePreview: false,
    })
    vi.spyOn(coursesRepository, 'hasActivePro').mockResolvedValue(false)
    const entSpy = vi.spyOn(coursesRepository, 'hasEntitlement').mockResolvedValue(false)

    const denied = await request(app)
      .put('/api/me/courses/lessons/102/progress')
      .set('x-telegram-init-data', DEV_TG_HEADER)
      .send({ watchedSec: 120 })
    expect(denied.status).toBe(403)

    entSpy.mockResolvedValue(true)
    vi.spyOn(coursesRepository, 'upsertLessonProgress').mockResolvedValue({
      lessonId: 102,
      watchedSec: 120,
      completedAt: null,
      updatedAt: new Date(),
    })

    const ok = await request(app)
      .put('/api/me/courses/lessons/102/progress')
      .set('x-telegram-init-data', DEV_TG_HEADER)
      .send({ watchedSec: 120, completed: false })
    expect(ok.status).toBe(200)
    expect(ok.body.watchedSec).toBe(120)
  })
})
