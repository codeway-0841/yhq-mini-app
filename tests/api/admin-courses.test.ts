import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import { createApp } from '../../server/app'
import { db } from '../../server/db/connection'
import { adminCoursesRepository } from '../../server/modules/courses/admin-courses.repository'
import { coursesRepository } from '../../server/modules/courses/courses.repository'

const app = createApp()

const ADMIN_TG = 'user=' + encodeURIComponent(JSON.stringify({ id: 100001, first_name: 'Admin' })) + '&hash=dev'
const USER_TG = 'user=' + encodeURIComponent(JSON.stringify({ id: 100002, first_name: 'Student' })) + '&hash=dev'

function mockAdminLookup(isAdmin: boolean) {
  const where = vi.fn().mockResolvedValue([{ isAdmin }])
  const from = vi.fn().mockReturnValue({ where })
  vi.spyOn(db, 'select').mockReturnValue({ from } as never)
}

describe('Admin Courses CMS API (/api/admin/courses)', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('blocks unauthenticated (401) and non-admin (403) requests', async () => {
    const unauth = await request(app).get('/api/admin/courses')
    expect(unauth.status).toBe(401)

    mockAdminLookup(false)
    const nonAdmin = await request(app).get('/api/admin/courses').set('x-telegram-init-data', USER_TG)
    expect(nonAdmin.status).toBe(403)
  })

  it('lists all courses with private/no-store for admin', async () => {
    mockAdminLookup(true)
    vi.spyOn(adminCoursesRepository, 'listAll').mockResolvedValue([
      {
        id: 1,
        slug: 'yhq-video',
        subjectId: 'yhq',
        titleUz: 'YHQ Video',
        titleRu: 'Видео ПДД',
        subtitleUz: '',
        subtitleRu: '',
        coverUrl: null,
        instructorName: 'Ali',
        accessMode: 'paid',
        priceUzs: 149_000,
        priceStars: 250,
        googlePlayProductId: null,
        status: 'draft',
        sortOrder: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ])

    const res = await request(app).get('/api/admin/courses').set('x-telegram-init-data', ADMIN_TG)
    expect(res.status).toBe(200)
    expect(res.headers['cache-control']).toBe('private, no-store')
    expect(res.body).toHaveLength(1)
    expect(res.body[0].status).toBe('draft')
  })

  it('validates course creation body (400 on bad slug, 201 on valid)', async () => {
    mockAdminLookup(true)
    const bad = await request(app)
      .post('/api/admin/courses')
      .set('x-telegram-init-data', ADMIN_TG)
      .send({ slug: 'BAD SLUG!', titleUz: 'A', titleRu: 'B' })
    expect(bad.status).toBe(400)

    mockAdminLookup(true)
    vi.spyOn(adminCoursesRepository, 'createCourse').mockResolvedValue({
      id: 2,
      slug: 'math-pro',
      subjectId: 'matematika',
      titleUz: 'Matematika Pro',
      titleRu: 'Математика Pro',
      subtitleUz: '',
      subtitleRu: '',
      coverUrl: null,
      instructorName: '',
      accessMode: 'pro_or_paid',
      priceUzs: 199_000,
      priceStars: 0,
      googlePlayProductId: null,
      status: 'draft',
      sortOrder: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const ok = await request(app)
      .post('/api/admin/courses')
      .set('x-telegram-init-data', ADMIN_TG)
      .send({
        slug: 'math-pro',
        subjectId: 'matematika',
        titleUz: 'Matematika Pro',
        titleRu: 'Математика Pro',
        accessMode: 'pro_or_paid',
        priceUzs: 199_000,
      })
    expect(ok.status).toBe(201)
    expect(ok.body.slug).toBe('math-pro')
  })

  it('attaches ready LiveKit recording as live_replay lesson and returns 404 when not ready', async () => {
    mockAdminLookup(true)
    const findSpy = vi.spyOn(adminCoursesRepository, 'findReadyLiveRecording').mockResolvedValueOnce(null)

    const notReady = await request(app)
      .post('/api/admin/courses/modules/10/attach-live-replay')
      .set('x-telegram-init-data', ADMIN_TG)
      .send({ liveRoomId: 55 })
    expect(notReady.status).toBe(404)
    expect(notReady.body.details).toBe('RECORDING_NOT_READY')

    mockAdminLookup(true)
    findSpy.mockResolvedValueOnce({
      roomId: 55,
      roomTitle: 'Jonli YHQ tahlili',
      recordingId: 9,
      r2Key: 'live-recordings/live_55.mp4',
    })
    vi.spyOn(adminCoursesRepository, 'createLesson').mockResolvedValue({
      id: 301,
      moduleId: 10,
      titleUz: 'Jonli YHQ tahlili',
      titleRu: 'Jonli YHQ tahlili',
      lessonType: 'live_replay',
      isFreePreview: false,
      durationSec: 0,
      videoProvider: 'r2',
      videoProviderId: 'live-recordings/live_55.mp4',
      interactiveRef: null,
      quizTopicId: null,
      liveRoomId: 55,
      sortOrder: 0,
      createdAt: new Date(),
    })

    const ok = await request(app)
      .post('/api/admin/courses/modules/10/attach-live-replay')
      .set('x-telegram-init-data', ADMIN_TG)
      .send({ liveRoomId: 55 })
    expect(ok.status).toBe(201)
    expect(ok.body.lessonType).toBe('live_replay')
    expect(ok.body.liveRoomId).toBe(55)
  })

  it('PATCH /api/admin/courses/:id preserves unspecified fields (no default overwrite) and maps 409 conflicts', async () => {
    mockAdminLookup(true)
    const updateSpy = vi.spyOn(adminCoursesRepository, 'updateCourse').mockResolvedValue({
      id: 1,
      slug: 'paid-course',
      subjectId: 'yhq',
      titleUz: 'Pullik',
      titleRu: 'Платный',
      subtitleUz: '',
      subtitleRu: '',
      coverUrl: null,
      instructorName: '',
      accessMode: 'paid',
      priceUzs: 149_000,
      priceStars: 0,
      googlePlayProductId: null,
      status: 'published',
      sortOrder: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const patched = await request(app)
      .patch('/api/admin/courses/1')
      .set('x-telegram-init-data', ADMIN_TG)
      .send({ status: 'published' })

    expect(patched.status).toBe(200)
    expect(updateSpy).toHaveBeenCalledWith(1, { status: 'published' })

    // Duplicate slug (23505) -> 409 SLUG_EXISTS
    mockAdminLookup(true)
    vi.spyOn(adminCoursesRepository, 'createCourse').mockRejectedValueOnce({ code: '23505' })
    const dup = await request(app)
      .post('/api/admin/courses')
      .set('x-telegram-init-data', ADMIN_TG)
      .send({ slug: 'dup-slug', titleUz: 'A1', titleRu: 'B1' })
    expect(dup.status).toBe(409)
    expect(dup.body.details).toBe('SLUG_EXISTS')

    // Delete course with existing orders (23503) -> 409 COURSE_HAS_ORDERS
    mockAdminLookup(true)
    vi.spyOn(adminCoursesRepository, 'deleteCourse').mockRejectedValueOnce({ code: '23503' })
    const del = await request(app)
      .delete('/api/admin/courses/1')
      .set('x-telegram-init-data', ADMIN_TG)
    expect(del.status).toBe(409)
    expect(del.body.details).toBe('COURSE_HAS_ORDERS')
  })

  it('updates module, updates lesson, and grants manual course entitlement to user', async () => {
    mockAdminLookup(true)
    const modSpy = vi.spyOn(adminCoursesRepository, 'updateModule').mockResolvedValue({
      id: 10,
      courseId: 1,
      titleUz: 'Yangilangan modul',
      titleRu: 'Обновлённый модуль',
      sortOrder: 20,
      createdAt: new Date(),
    })

    const modRes = await request(app)
      .patch('/api/admin/courses/modules/10')
      .set('x-telegram-init-data', ADMIN_TG)
      .send({ titleUz: 'Yangilangan modul', sortOrder: 20 })
    expect(modRes.status).toBe(200)
    expect(modSpy).toHaveBeenCalledWith(10, { titleUz: 'Yangilangan modul', sortOrder: 20 })

    mockAdminLookup(true)
    const lessonSpy = vi.spyOn(adminCoursesRepository, 'updateLesson').mockResolvedValue({
      id: 301,
      moduleId: 10,
      titleUz: '1-dars (yangilandi)',
      titleRu: 'Урок 1',
      lessonType: 'video',
      isFreePreview: true,
      durationSec: 420,
      videoProvider: 'bunny',
      videoProviderId: 'guid-123',
      interactiveRef: null,
      quizTopicId: null,
      liveRoomId: null,
      sortOrder: 10,
      createdAt: new Date(),
    })

    const lessonRes = await request(app)
      .patch('/api/admin/courses/lessons/301')
      .set('x-telegram-init-data', ADMIN_TG)
      .send({ videoProvider: 'bunny', videoProviderId: 'guid-123', durationSec: 420, isFreePreview: true })
    expect(lessonRes.status).toBe(200)
    expect(lessonSpy).toHaveBeenCalledWith(301, {
      videoProvider: 'bunny',
      videoProviderId: 'guid-123',
      durationSec: 420,
      isFreePreview: true,
    })

    mockAdminLookup(true)
    const grantSpy = vi.spyOn(coursesRepository, 'grantEntitlement').mockResolvedValue({
      id: 77,
      userId: '555001',
      courseId: 1,
      source: 'admin',
      orderId: null,
      grantedAt: new Date(),
      expiresAt: null,
    })

    const grantRes = await request(app)
      .post('/api/admin/courses/1/grant')
      .set('x-telegram-init-data', ADMIN_TG)
      .send({ userId: '555001' })
    expect(grantRes.status).toBe(201)
    expect(grantRes.body.ok).toBe(true)
    expect(grantSpy).toHaveBeenCalledWith({
      userId: '555001',
      courseId: 1,
      source: 'admin',
      expiresAt: null,
    })
  })
})
