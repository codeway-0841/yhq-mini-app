import { Router } from 'express'
import { z } from 'zod'
import { requireAdmin } from '../../middleware/admin'
import { validate } from '../../middleware/validate'
import { wrap, AppError } from '../../middleware/error-handler'
import { COURSE_ACCESS_MODES, COURSE_LESSON_TYPES, COURSE_VIDEO_PROVIDERS } from '../../schema'
import { adminCoursesRepository } from './admin-courses.repository'
import { coursesRepository } from './courses.repository'
import { extractYouTubeVideoId } from './video-signer'

const router = Router()

router.use('/admin/courses', requireAdmin, (_req, res, next) => {
  res.setHeader('Cache-Control', 'private, no-store')
  next()
})

const IdParams = z.object({ id: z.coerce.number().int().positive() })
const ModuleIdParams = z.object({ moduleId: z.coerce.number().int().positive() })
const LessonIdParams = z.object({ lessonId: z.coerce.number().int().positive() })

const BaseCourseBody = z.object({
  slug: z.string().regex(/^[a-z0-9-]{2,80}$/),
  subjectId: z.string().regex(/^[a-z0-9_-]{1,40}$/).nullable().optional(),
  titleUz: z.string().trim().min(2).max(120),
  titleRu: z.string().trim().min(2).max(120),
  subtitleUz: z.string().trim().max(300).optional(),
  subtitleRu: z.string().trim().max(300).optional(),
  coverUrl: z.string().trim().max(500).nullable().optional(),
  instructorName: z.string().trim().max(80).optional(),
  accessMode: z.enum(COURSE_ACCESS_MODES),
  priceUzs: z.number().int().min(0).max(50_000_000),
  priceStars: z.number().int().min(0).max(100_000).optional(),
  googlePlayProductId: z.string().trim().max(80).nullable().optional(),
  status: z.enum(['draft', 'published']),
  sortOrder: z.number().int().min(0).max(10_000).optional(),
})

const CreateCourseBody = BaseCourseBody.extend({
  accessMode: z.enum(COURSE_ACCESS_MODES).default('free'),
  priceUzs: z.number().int().min(0).max(50_000_000).default(0),
  status: z.enum(['draft', 'published']).default('draft'),
})

const UpdateCourseBody = BaseCourseBody.partial().refine(
  (obj) => Object.keys(obj).length > 0,
  { message: 'Kamida bitta maydon kerak' },
)

const CreateModuleBody = z.object({
  titleUz: z.string().trim().min(2).max(120),
  titleRu: z.string().trim().min(2).max(120),
  sortOrder: z.number().int().min(0).max(10_000).optional(),
})

const UpdateModuleBody = CreateModuleBody.partial().refine(
  (obj) => Object.keys(obj).length > 0,
  { message: 'Kamida bitta maydon kerak' },
)

const CreateLessonBody = z.object({
  titleUz: z.string().trim().min(2).max(120),
  titleRu: z.string().trim().min(2).max(120),
  lessonType: z.enum(COURSE_LESSON_TYPES),
  isFreePreview: z.boolean().optional(),
  durationSec: z.number().int().min(0).max(86_400).optional(),
  videoProvider: z.enum(COURSE_VIDEO_PROVIDERS).nullable().optional(),
  videoProviderId: z.string().trim().max(200).nullable().optional(),
  interactiveRef: z.string().trim().max(200).nullable().optional(),
  quizTopicId: z.number().int().positive().nullable().optional(),
  liveRoomId: z.number().int().positive().nullable().optional(),
  sortOrder: z.number().int().min(0).max(10_000).optional(),
})

const UpdateLessonBody = CreateLessonBody.partial().refine(
  (obj) => Object.keys(obj).length > 0,
  { message: 'Kamida bitta maydon kerak' },
)

const GrantCourseAccessBody = z.object({
  userId: z.string().trim().min(1).max(64),
  days: z.number().int().min(1).max(3650).nullable().optional(),
})

const AttachLiveReplayBody = z.object({
  liveRoomId: z.number().int().positive(),
  titleUz: z.string().trim().min(2).max(120).optional(),
  titleRu: z.string().trim().min(2).max(120).optional(),
  isFreePreview: z.boolean().optional(),
  durationSec: z.number().int().min(0).max(86_400).optional(),
  sortOrder: z.number().int().min(0).max(10_000).optional(),
})

function pgCode(err: unknown): string | undefined {
  if (!err || typeof err !== 'object') return undefined
  const e = err as { code?: unknown; cause?: { code?: unknown } }
  return typeof e.code === 'string' ? e.code : typeof e.cause?.code === 'string' ? e.cause.code : undefined
}

router.get(
  '/admin/courses',
  wrap(async (_req, res) => {
    res.json(await adminCoursesRepository.listAll())
  }),
)

router.post(
  '/admin/courses',
  validate({ body: CreateCourseBody }),
  wrap(async (req, res) => {
    try {
      const created = await adminCoursesRepository.createCourse(req.body as z.infer<typeof CreateCourseBody>)
      res.status(201).json(created)
    } catch (err) {
      if (pgCode(err) === '23505') throw new AppError(409, 'Bu slug allaqachon mavjud', 'SLUG_EXISTS')
      throw err
    }
  }),
)

router.patch(
  '/admin/courses/:id',
  validate({ params: IdParams, body: UpdateCourseBody }),
  wrap(async (req, res) => {
    const { id } = req.params as unknown as z.infer<typeof IdParams>
    try {
      const updated = await adminCoursesRepository.updateCourse(id, req.body as z.infer<typeof UpdateCourseBody>)
      if (!updated) throw new AppError(404, 'Kurs topilmadi', 'COURSE_NOT_FOUND')
      res.json(updated)
    } catch (err) {
      if (pgCode(err) === '23505') throw new AppError(409, 'Bu slug allaqachon mavjud', 'SLUG_EXISTS')
      throw err
    }
  }),
)

router.delete(
  '/admin/courses/:id',
  validate({ params: IdParams }),
  wrap(async (req, res) => {
    const { id } = req.params as unknown as z.infer<typeof IdParams>
    try {
      const deleted = await adminCoursesRepository.deleteCourse(id)
      if (!deleted) throw new AppError(404, 'Kurs topilmadi', 'COURSE_NOT_FOUND')
      res.json({ ok: true })
    } catch (err) {
      if (pgCode(err) === '23503') {
        throw new AppError(409, 'Bu kursga bog‘langan to‘lovlar bor — avval draft qiling', 'COURSE_HAS_ORDERS')
      }
      throw err
    }
  }),
)

router.get(
  '/admin/courses/:id/structure',
  validate({ params: IdParams }),
  wrap(async (req, res) => {
    const { id } = req.params as unknown as z.infer<typeof IdParams>
    const structure = await adminCoursesRepository.getCourseStructure(id)
    if (!structure) throw new AppError(404, 'Kurs topilmadi', 'COURSE_NOT_FOUND')
    res.json(structure)
  }),
)

router.post(
  '/admin/courses/:id/modules',
  validate({ params: IdParams, body: CreateModuleBody }),
  wrap(async (req, res) => {
    const { id } = req.params as unknown as z.infer<typeof IdParams>
    const { titleUz, titleRu, sortOrder } = req.body as z.infer<typeof CreateModuleBody>
    try {
      const mod = await adminCoursesRepository.createModule(id, titleUz, titleRu, sortOrder)
      res.status(201).json(mod)
    } catch (err) {
      if (pgCode(err) === '23503') throw new AppError(404, 'Kurs topilmadi', 'COURSE_NOT_FOUND')
      throw err
    }
  }),
)

router.delete(
  '/admin/courses/modules/:moduleId',
  validate({ params: ModuleIdParams }),
  wrap(async (req, res) => {
    const { moduleId } = req.params as unknown as z.infer<typeof ModuleIdParams>
    const deleted = await adminCoursesRepository.deleteModule(moduleId)
    if (!deleted) throw new AppError(404, 'Modul topilmadi', 'MODULE_NOT_FOUND')
    res.json({ ok: true })
  }),
)

router.patch(
  '/admin/courses/modules/:moduleId',
  validate({ params: ModuleIdParams, body: UpdateModuleBody }),
  wrap(async (req, res) => {
    const { moduleId } = req.params as unknown as z.infer<typeof ModuleIdParams>
    const updated = await adminCoursesRepository.updateModule(moduleId, req.body as z.infer<typeof UpdateModuleBody>)
    if (!updated) throw new AppError(404, 'Modul topilmadi', 'MODULE_NOT_FOUND')
    res.json(updated)
  }),
)

router.post(
  '/admin/courses/modules/:moduleId/lessons',
  validate({ params: ModuleIdParams, body: CreateLessonBody }),
  wrap(async (req, res) => {
    const { moduleId } = req.params as unknown as z.infer<typeof ModuleIdParams>
    const body = req.body as z.infer<typeof CreateLessonBody>
    if (body.videoProvider === 'youtube' && body.videoProviderId) {
      const ytId = extractYouTubeVideoId(body.videoProviderId)
      if (!ytId) throw new AppError(400, 'Yaroqsiz YouTube URL yoki video ID', 'INVALID_YOUTUBE_URL')
      body.videoProviderId = ytId
    }
    try {
      const lesson = await adminCoursesRepository.createLesson({ moduleId, ...body })
      res.status(201).json(lesson)
    } catch (err) {
      if (pgCode(err) === '23503') throw new AppError(404, 'Modul topilmadi', 'MODULE_NOT_FOUND')
      throw err
    }
  }),
)

router.delete(
  '/admin/courses/lessons/:lessonId',
  validate({ params: LessonIdParams }),
  wrap(async (req, res) => {
    const { lessonId } = req.params as unknown as z.infer<typeof LessonIdParams>
    const deleted = await adminCoursesRepository.deleteLesson(lessonId)
    if (!deleted) throw new AppError(404, 'Dars topilmadi', 'LESSON_NOT_FOUND')
    res.json({ ok: true })
  }),
)

router.patch(
  '/admin/courses/lessons/:lessonId',
  validate({ params: LessonIdParams, body: UpdateLessonBody }),
  wrap(async (req, res) => {
    const { lessonId } = req.params as unknown as z.infer<typeof LessonIdParams>
    const body = req.body as z.infer<typeof UpdateLessonBody>
    if (body.videoProvider === 'youtube' && body.videoProviderId) {
      const ytId = extractYouTubeVideoId(body.videoProviderId)
      if (!ytId) throw new AppError(400, 'Yaroqsiz YouTube URL yoki video ID', 'INVALID_YOUTUBE_URL')
      body.videoProviderId = ytId
    }
    const updated = await adminCoursesRepository.updateLesson(lessonId, body)
    if (!updated) throw new AppError(404, 'Dars topilmadi', 'LESSON_NOT_FOUND')
    res.json(updated)
  }),
)

router.post(
  '/admin/courses/:id/grant',
  validate({ params: IdParams, body: GrantCourseAccessBody }),
  wrap(async (req, res) => {
    const { id } = req.params as unknown as z.infer<typeof IdParams>
    const { userId, days } = req.body as z.infer<typeof GrantCourseAccessBody>
    const expiresAt = typeof days === 'number' ? new Date(Date.now() + days * 86_400_000) : null
    try {
      const granted = await coursesRepository.grantEntitlement({
        userId,
        courseId: id,
        source: 'admin',
        expiresAt,
      })
      res.status(201).json({ ok: true, entitlement: granted })
    } catch (err) {
      if (pgCode(err) === '23503') {
        throw new AppError(404, 'Foydalanuvchi yoki kurs topilmadi', 'USER_OR_COURSE_NOT_FOUND')
      }
      throw err
    }
  }),
)

router.post(
  '/admin/courses/modules/:moduleId/attach-live-replay',
  validate({ params: ModuleIdParams, body: AttachLiveReplayBody }),
  wrap(async (req, res) => {
    const { moduleId } = req.params as unknown as z.infer<typeof ModuleIdParams>
    const body = req.body as z.infer<typeof AttachLiveReplayBody>

    const recording = await adminCoursesRepository.findReadyLiveRecording(body.liveRoomId)
    if (!recording || !recording.r2Key) {
      throw new AppError(404, 'Tayyor jonli dars yozuvi topilmadi', 'RECORDING_NOT_READY')
    }

    try {
      const lesson = await adminCoursesRepository.createLesson({
        moduleId,
        titleUz: body.titleUz ?? recording.roomTitle,
        titleRu: body.titleRu ?? recording.roomTitle,
        lessonType: 'live_replay',
        isFreePreview: body.isFreePreview ?? false,
        durationSec: body.durationSec ?? 0,
        videoProvider: 'r2',
        videoProviderId: recording.r2Key,
        liveRoomId: recording.roomId,
        sortOrder: body.sortOrder ?? 0,
      })
      res.status(201).json(lesson)
    } catch (err) {
      if (pgCode(err) === '23503') throw new AppError(404, 'Modul topilmadi', 'MODULE_NOT_FOUND')
      throw err
    }
  }),
)

export default router
