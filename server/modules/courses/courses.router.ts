import { Router } from 'express'
import { z } from 'zod'
import { wrap, AppError } from '../../middleware/error-handler'
import { validate } from '../../middleware/validate'
import {
  AiCourseAnswersSchema,
  gradeCoursePractices,
  isLessonFullyAnswered,
  toPublicCourseLesson,
} from '../../../shared/ai-courses'
import { canAccessLesson } from './course.access'
import { coursesRepository } from './courses.repository'
import { interactiveLessonsRepository } from './interactive-lessons.repository'
import { buildLessonPlayback } from './video-signer'

const router = Router()

const PUBLIC_CACHE = 'public, max-age=60, s-maxage=300, stale-while-revalidate=600'

const ListCoursesQuery = z.object({
  subject: z.string().regex(/^[a-z0-9_-]{1,40}$/).optional(),
})

const SlugParams = z.object({
  slug: z.string().regex(/^[a-z0-9-]{2,80}$/),
})

const LessonAccessParams = z.object({
  slug: z.string().regex(/^[a-z0-9-]{2,80}$/),
  lessonId: z.coerce.number().int().positive(),
})

const LessonProgressParams = z.object({
  lessonId: z.coerce.number().int().positive(),
})

const LessonProgressBody = z.object({
  watchedSec: z.number().int().min(0).max(86_400),
  completed: z.boolean().optional(),
})

const InteractiveCompleteBody = z.object({
  answers: AiCourseAnswersSchema,
  clientToken: z.string().min(8).max(100),
})

function requireUserId(req: unknown): string {
  const userId = (req as { userId?: string }).userId
  if (!userId) throw new AppError(401, 'UNAUTHORIZED')
  return userId
}

// ── Public catalog (CDN-cacheable, no user data, no videoProviderId) ─────────

router.get(
  '/courses',
  validate({ query: ListCoursesQuery }),
  wrap(async (req, res) => {
    const { subject } = req.query as z.infer<typeof ListCoursesQuery>
    const list = await coursesRepository.listPublished(subject)
    res.setHeader('Cache-Control', PUBLIC_CACHE)
    res.json(list)
  }),
)

router.get(
  '/courses/:slug',
  validate({ params: SlugParams }),
  wrap(async (req, res) => {
    const { slug } = req.params as z.infer<typeof SlugParams>
    const course = await coursesRepository.findPublishedBySlug(slug)
    if (!course) throw new AppError(404, 'COURSE_NOT_FOUND')
    res.setHeader('Cache-Control', PUBLIC_CACHE)
    res.json(course)
  }),
)

// ── Authenticated user course endpoints (private, no-store) ──────────────────

router.use('/me/courses', (_req, res, next) => {
  res.setHeader('Cache-Control', 'private, no-store')
  next()
})

router.get(
  '/me/courses',
  wrap(async (req, res) => {
    const userId = requireUserId(req)
    const [hasPro, data] = await Promise.all([
      coursesRepository.hasActivePro(userId),
      coursesRepository.listUserCourses(userId),
    ])
    res.json({ hasPro, ...data })
  }),
)

router.get(
  '/me/courses/:slug/lessons/:lessonId/access',
  validate({ params: LessonAccessParams }),
  wrap(async (req, res) => {
    const userId = requireUserId(req)
    const { slug, lessonId } = req.params as unknown as z.infer<typeof LessonAccessParams>

    const item = await coursesRepository.findPublishedLesson(slug, lessonId)
    if (!item) throw new AppError(404, 'LESSON_NOT_FOUND')

    const [hasPro, hasEntitlement] = item.isFreePreview
      ? [false, false]
      : await Promise.all([
          coursesRepository.hasActivePro(userId),
          coursesRepository.hasEntitlement(userId, item.courseId),
        ])

    if (!canAccessLesson(item.accessMode, item.isFreePreview, { hasPro, hasEntitlement })) {
      throw new AppError(403, 'COURSE_LOCKED')
    }

    const playback = buildLessonPlayback({
      videoProvider: item.videoProvider,
      videoProviderId: item.videoProviderId,
    })

    res.json({
      granted: true,
      courseId: item.courseId,
      lessonId: item.lessonId,
      lessonType: item.lessonType,
      durationSec: item.durationSec,
      interactiveRef: item.interactiveRef,
      quizTopicId: item.quizTopicId,
      liveRoomId: item.liveRoomId,
      videoReady: Boolean(item.videoProviderId),
      playback,
    })
  }),
)

router.put(
  '/me/courses/lessons/:lessonId/progress',
  validate({ params: LessonProgressParams, body: LessonProgressBody }),
  wrap(async (req, res) => {
    const userId = requireUserId(req)
    const { lessonId } = req.params as unknown as z.infer<typeof LessonProgressParams>
    const { watchedSec, completed } = req.body as z.infer<typeof LessonProgressBody>

    const item = await coursesRepository.findPublishedLessonById(lessonId)
    if (!item) throw new AppError(404, 'LESSON_NOT_FOUND')

    const [hasPro, hasEntitlement] = item.isFreePreview
      ? [false, false]
      : await Promise.all([
          coursesRepository.hasActivePro(userId),
          coursesRepository.hasEntitlement(userId, item.courseId),
        ])

    if (!canAccessLesson(item.accessMode, item.isFreePreview, { hasPro, hasEntitlement })) {
      throw new AppError(403, 'COURSE_LOCKED')
    }

    const updated = await coursesRepository.upsertLessonProgress(userId, lessonId, watchedSec, completed)
    res.json(updated)
  }),
)

// ── Umumiy interaktiv darslar (Brilliant-style, server-authoritative) ─────────

router.get(
  '/me/courses/:slug/lessons/:lessonId/interactive',
  validate({ params: LessonAccessParams }),
  wrap(async (req, res) => {
    const userId = requireUserId(req)
    const { slug, lessonId } = req.params as unknown as z.infer<typeof LessonAccessParams>

    const item = await coursesRepository.findPublishedLesson(slug, lessonId)
    if (!item) throw new AppError(404, 'LESSON_NOT_FOUND')

    const [hasPro, hasEntitlement] = item.isFreePreview
      ? [false, false]
      : await Promise.all([
          coursesRepository.hasActivePro(userId),
          coursesRepository.hasEntitlement(userId, item.courseId),
        ])

    if (!canAccessLesson(item.accessMode, item.isFreePreview, { hasPro, hasEntitlement })) {
      throw new AppError(403, 'COURSE_LOCKED')
    }

    const payload = await interactiveLessonsRepository.getPayload(item.lessonId)
    if (!payload) throw new AppError(404, 'INTERACTIVE_LESSON_NOT_FOUND')
    const grading = await interactiveLessonsRepository.getGrading(userId, item.lessonId)
    res.json({ lessonId: item.lessonId, lesson: toPublicCourseLesson(payload), grading })
  }),
)

router.post(
  '/me/courses/:slug/lessons/:lessonId/interactive/complete',
  validate({ params: LessonAccessParams, body: InteractiveCompleteBody }),
  wrap(async (req, res) => {
    const userId = requireUserId(req)
    const { slug, lessonId } = req.params as unknown as z.infer<typeof LessonAccessParams>
    const { answers, clientToken } = req.body as z.infer<typeof InteractiveCompleteBody>

    const item = await coursesRepository.findPublishedLesson(slug, lessonId)
    if (!item) throw new AppError(404, 'LESSON_NOT_FOUND')

    const [hasPro, hasEntitlement] = item.isFreePreview
      ? [false, false]
      : await Promise.all([
          coursesRepository.hasActivePro(userId),
          coursesRepository.hasEntitlement(userId, item.courseId),
        ])

    if (!canAccessLesson(item.accessMode, item.isFreePreview, { hasPro, hasEntitlement })) {
      throw new AppError(403, 'COURSE_LOCKED')
    }

    const payload = await interactiveLessonsRepository.getPayload(item.lessonId)
    if (!payload) throw new AppError(404, 'INTERACTIVE_LESSON_NOT_FOUND')
    if (!isLessonFullyAnswered(payload.practices, answers)) {
      throw new AppError(400, 'INCOMPLETE_ANSWERS')
    }

    const grading = gradeCoursePractices(payload.practices, answers)
    const result = await interactiveLessonsRepository.completeLesson({
      courseId: item.courseId,
      lessonId: item.lessonId,
      userId,
      answers,
      grading,
      clientToken,
    })
    res.json({
      ok: true,
      duplicate: result.duplicate,
      grading: result.grading,
      coinsAwarded: result.coinsAwarded,
      balance: result.balance,
    })
  }),
)

export default router
