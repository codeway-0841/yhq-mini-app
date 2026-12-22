import { and, asc, eq, gt, isNull, or, sql } from 'drizzle-orm'
import { db } from '../../db/connection'
import {
  courses,
  courseModules,
  courseLessons,
  courseEntitlements,
  courseLessonProgress,
  users,
  type CourseEntitlementSource,
} from '../../schema'
import {
  toPublicCourseLesson,
  toPublicCourseSummary,
  type PublicCourseDetail,
  type PublicCourseSummary,
} from './course.access'

export const coursesRepository = {
  async listPublished(subjectId?: string): Promise<PublicCourseSummary[]> {
    const where = subjectId
      ? and(eq(courses.status, 'published'), eq(courses.subjectId, subjectId))
      : eq(courses.status, 'published')

    const rows = await db
      .select({
        id: courses.id,
        slug: courses.slug,
        subjectId: courses.subjectId,
        titleUz: courses.titleUz,
        titleRu: courses.titleRu,
        subtitleUz: courses.subtitleUz,
        subtitleRu: courses.subtitleRu,
        coverUrl: courses.coverUrl,
        instructorName: courses.instructorName,
        accessMode: courses.accessMode,
        priceUzs: courses.priceUzs,
        priceStars: courses.priceStars,
        googlePlayProductId: courses.googlePlayProductId,
        sortOrder: courses.sortOrder,
      })
      .from(courses)
      .where(where)
      .orderBy(asc(courses.sortOrder), asc(courses.id))

    return rows.map(toPublicCourseSummary)
  },

  async findPublishedById(courseId: number): Promise<PublicCourseSummary | null> {
    const [course] = await db
      .select({
        id: courses.id,
        slug: courses.slug,
        subjectId: courses.subjectId,
        titleUz: courses.titleUz,
        titleRu: courses.titleRu,
        subtitleUz: courses.subtitleUz,
        subtitleRu: courses.subtitleRu,
        coverUrl: courses.coverUrl,
        instructorName: courses.instructorName,
        accessMode: courses.accessMode,
        priceUzs: courses.priceUzs,
        priceStars: courses.priceStars,
        googlePlayProductId: courses.googlePlayProductId,
        sortOrder: courses.sortOrder,
      })
      .from(courses)
      .where(and(eq(courses.id, courseId), eq(courses.status, 'published')))
      .limit(1)

    return course ? toPublicCourseSummary(course) : null
  },

  async findPublishedByGooglePlayProductId(productId: string): Promise<PublicCourseSummary | null> {
    const [course] = await db
      .select({
        id: courses.id,
        slug: courses.slug,
        subjectId: courses.subjectId,
        titleUz: courses.titleUz,
        titleRu: courses.titleRu,
        subtitleUz: courses.subtitleUz,
        subtitleRu: courses.subtitleRu,
        coverUrl: courses.coverUrl,
        instructorName: courses.instructorName,
        accessMode: courses.accessMode,
        priceUzs: courses.priceUzs,
        priceStars: courses.priceStars,
        googlePlayProductId: courses.googlePlayProductId,
        sortOrder: courses.sortOrder,
      })
      .from(courses)
      .where(and(eq(courses.googlePlayProductId, productId), eq(courses.status, 'published')))
      .limit(1)

    return course ? toPublicCourseSummary(course) : null
  },

  async findPublishedBySlug(slug: string): Promise<PublicCourseDetail | null> {
    const [course] = await db
      .select({
        id: courses.id,
        slug: courses.slug,
        subjectId: courses.subjectId,
        titleUz: courses.titleUz,
        titleRu: courses.titleRu,
        subtitleUz: courses.subtitleUz,
        subtitleRu: courses.subtitleRu,
        coverUrl: courses.coverUrl,
        instructorName: courses.instructorName,
        accessMode: courses.accessMode,
        priceUzs: courses.priceUzs,
        priceStars: courses.priceStars,
        googlePlayProductId: courses.googlePlayProductId,
        sortOrder: courses.sortOrder,
      })
      .from(courses)
      .where(and(eq(courses.slug, slug), eq(courses.status, 'published')))
      .limit(1)

    if (!course) return null

    const modules = await db
      .select({
        id: courseModules.id,
        titleUz: courseModules.titleUz,
        titleRu: courseModules.titleRu,
        sortOrder: courseModules.sortOrder,
      })
      .from(courseModules)
      .where(eq(courseModules.courseId, course.id))
      .orderBy(asc(courseModules.sortOrder), asc(courseModules.id))

    const moduleIds = modules.map((m) => m.id)
    const lessonsByModule = new Map<number, ReturnType<typeof toPublicCourseLesson>[]>()

    if (moduleIds.length > 0) {
      const lessonRows = await db
        .select({
          id: courseLessons.id,
          moduleId: courseLessons.moduleId,
          titleUz: courseLessons.titleUz,
          titleRu: courseLessons.titleRu,
          lessonType: courseLessons.lessonType,
          isFreePreview: courseLessons.isFreePreview,
          durationSec: courseLessons.durationSec,
          sortOrder: courseLessons.sortOrder,
        })
        .from(courseLessons)
        .innerJoin(courseModules, eq(courseLessons.moduleId, courseModules.id))
        .where(eq(courseModules.courseId, course.id))
        .orderBy(asc(courseLessons.sortOrder), asc(courseLessons.id))

      for (const l of lessonRows) {
        const list = lessonsByModule.get(l.moduleId) ?? []
        list.push(toPublicCourseLesson(l))
        lessonsByModule.set(l.moduleId, list)
      }
    }

    return {
      ...toPublicCourseSummary(course),
      modules: modules.map((m) => ({
        ...m,
        lessons: lessonsByModule.get(m.id) ?? [],
      })),
    }
  },

  async findPublishedLesson(slug: string, lessonId: number) {
    const [row] = await db
      .select({
        courseId: courses.id,
        courseSlug: courses.slug,
        accessMode: courses.accessMode,
        lessonId: courseLessons.id,
        lessonType: courseLessons.lessonType,
        isFreePreview: courseLessons.isFreePreview,
        durationSec: courseLessons.durationSec,
        videoProvider: courseLessons.videoProvider,
        videoProviderId: courseLessons.videoProviderId,
        interactiveRef: courseLessons.interactiveRef,
        quizTopicId: courseLessons.quizTopicId,
        liveRoomId: courseLessons.liveRoomId,
      })
      .from(courseLessons)
      .innerJoin(courseModules, eq(courseLessons.moduleId, courseModules.id))
      .innerJoin(courses, eq(courseModules.courseId, courses.id))
      .where(
        and(
          eq(courses.slug, slug),
          eq(courses.status, 'published'),
          eq(courseLessons.id, lessonId),
        ),
      )
      .limit(1)

    return row ?? null
  },

  async findPublishedLessonById(lessonId: number) {
    const [row] = await db
      .select({
        courseId: courses.id,
        accessMode: courses.accessMode,
        lessonId: courseLessons.id,
        isFreePreview: courseLessons.isFreePreview,
      })
      .from(courseLessons)
      .innerJoin(courseModules, eq(courseLessons.moduleId, courseModules.id))
      .innerJoin(courses, eq(courseModules.courseId, courses.id))
      .where(and(eq(courseLessons.id, lessonId), eq(courses.status, 'published')))
      .limit(1)

    return row ?? null
  },

  async hasActivePro(userId: string): Promise<boolean> {
    const now = new Date()
    const [u] = await db
      .select({ tariff: users.tariff, premiumUntil: users.premiumUntil })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)

    if (!u) return false
    if (u.tariff === 'premium' && (!u.premiumUntil || u.premiumUntil > now)) return true
    if (u.premiumUntil && u.premiumUntil > now) return true
    return false
  },

  async hasEntitlement(userId: string, courseId: number): Promise<boolean> {
    const now = new Date()
    const [row] = await db
      .select({ id: courseEntitlements.id })
      .from(courseEntitlements)
      .where(
        and(
          eq(courseEntitlements.userId, userId),
          eq(courseEntitlements.courseId, courseId),
          or(isNull(courseEntitlements.expiresAt), gt(courseEntitlements.expiresAt, now)),
        ),
      )
      .limit(1)

    return Boolean(row)
  },

  async listUserCourses(userId: string) {
    const now = new Date()
    const [entitlements, progress] = await Promise.all([
      db
        .select({
          courseId: courseEntitlements.courseId,
          source: courseEntitlements.source,
          grantedAt: courseEntitlements.grantedAt,
          expiresAt: courseEntitlements.expiresAt,
        })
        .from(courseEntitlements)
        .where(
          and(
            eq(courseEntitlements.userId, userId),
            or(isNull(courseEntitlements.expiresAt), gt(courseEntitlements.expiresAt, now)),
          ),
        ),
      db
        .select({
          lessonId: courseLessonProgress.lessonId,
          watchedSec: courseLessonProgress.watchedSec,
          completedAt: courseLessonProgress.completedAt,
          updatedAt: courseLessonProgress.updatedAt,
        })
        .from(courseLessonProgress)
        .where(eq(courseLessonProgress.userId, userId)),
    ])

    return { entitlements, progress }
  },

  async upsertLessonProgress(
    userId: string,
    lessonId: number,
    watchedSec: number,
    completed?: boolean,
  ) {
    const now = new Date()
    const [row] = await db
      .insert(courseLessonProgress)
      .values({
        userId,
        lessonId,
        watchedSec,
        completedAt: completed ? now : null,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [courseLessonProgress.userId, courseLessonProgress.lessonId],
        set: {
          watchedSec,
          completedAt: completed
            ? sql`COALESCE(${courseLessonProgress.completedAt}, ${now})`
            : courseLessonProgress.completedAt,
          updatedAt: now,
        },
      })
      .returning({
        lessonId: courseLessonProgress.lessonId,
        watchedSec: courseLessonProgress.watchedSec,
        completedAt: courseLessonProgress.completedAt,
        updatedAt: courseLessonProgress.updatedAt,
      })

    return row
  },

  async grantEntitlement(params: {
    userId: string
    courseId: number
    source: CourseEntitlementSource
    orderId?: string | null
    expiresAt?: Date | null
  }) {
    const [row] = await db
      .insert(courseEntitlements)
      .values({
        userId: params.userId,
        courseId: params.courseId,
        source: params.source,
        orderId: params.orderId ?? null,
        expiresAt: params.expiresAt ?? null,
      })
      .onConflictDoUpdate({
        target: [courseEntitlements.userId, courseEntitlements.courseId],
        set: {
          source: params.source,
          orderId: params.orderId ?? null,
          expiresAt: sql`CASE WHEN ${courseEntitlements.expiresAt} IS NULL OR EXCLUDED.expires_at IS NULL THEN NULL ELSE GREATEST(${courseEntitlements.expiresAt}, EXCLUDED.expires_at) END`,
        },
      })
      .returning()

    return row
  },
}
