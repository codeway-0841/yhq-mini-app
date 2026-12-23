import { and, asc, desc, eq } from 'drizzle-orm'
import { db } from '../../db/connection'
import {
  courses,
  courseModules,
  courseLessons,
  liveRooms,
  liveRecordings,
  type CourseAccessMode,
  type CourseLessonType,
  type CourseVideoProvider,
} from '../../schema'

export interface CreateCourseInput {
  slug: string
  subjectId?: string | null
  titleUz: string
  titleRu: string
  subtitleUz?: string
  subtitleRu?: string
  coverUrl?: string | null
  instructorName?: string
  accessMode: CourseAccessMode
  priceUzs: number
  priceStars?: number
  googlePlayProductId?: string | null
  status?: 'draft' | 'published'
  sortOrder?: number
}

export interface UpdateCourseInput {
  slug?: string
  subjectId?: string | null
  titleUz?: string
  titleRu?: string
  subtitleUz?: string
  subtitleRu?: string
  coverUrl?: string | null
  instructorName?: string
  accessMode?: CourseAccessMode
  priceUzs?: number
  priceStars?: number
  googlePlayProductId?: string | null
  status?: 'draft' | 'published'
  sortOrder?: number
}

export interface CreateLessonInput {
  moduleId: number
  titleUz: string
  titleRu: string
  lessonType: CourseLessonType
  isFreePreview?: boolean
  durationSec?: number
  videoProvider?: CourseVideoProvider | null
  videoProviderId?: string | null
  interactiveRef?: string | null
  quizTopicId?: number | null
  liveRoomId?: number | null
  sortOrder?: number
}

export interface UpdateModuleInput {
  titleUz?: string
  titleRu?: string
  sortOrder?: number
}

export interface UpdateLessonInput {
  titleUz?: string
  titleRu?: string
  lessonType?: CourseLessonType
  isFreePreview?: boolean
  durationSec?: number
  videoProvider?: CourseVideoProvider | null
  videoProviderId?: string | null
  interactiveRef?: string | null
  quizTopicId?: number | null
  liveRoomId?: number | null
  sortOrder?: number
}

export const adminCoursesRepository = {
  async listAll() {
    return db
      .select()
      .from(courses)
      .orderBy(asc(courses.sortOrder), asc(courses.id))
  },

  async createCourse(input: CreateCourseInput) {
    const [row] = await db
      .insert(courses)
      .values({
        slug: input.slug,
        subjectId: input.subjectId ?? null,
        titleUz: input.titleUz,
        titleRu: input.titleRu,
        subtitleUz: input.subtitleUz ?? '',
        subtitleRu: input.subtitleRu ?? '',
        coverUrl: input.coverUrl ?? null,
        instructorName: input.instructorName ?? '',
        accessMode: input.accessMode,
        priceUzs: input.priceUzs,
        priceStars: input.priceStars ?? 0,
        googlePlayProductId: input.googlePlayProductId ?? null,
        status: input.status ?? 'draft',
        sortOrder: input.sortOrder ?? 0,
      })
      .returning()
    return row
  },

  async updateCourse(id: number, input: UpdateCourseInput) {
    const [row] = await db
      .update(courses)
      .set({
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.subjectId !== undefined ? { subjectId: input.subjectId } : {}),
        ...(input.titleUz !== undefined ? { titleUz: input.titleUz } : {}),
        ...(input.titleRu !== undefined ? { titleRu: input.titleRu } : {}),
        ...(input.subtitleUz !== undefined ? { subtitleUz: input.subtitleUz } : {}),
        ...(input.subtitleRu !== undefined ? { subtitleRu: input.subtitleRu } : {}),
        ...(input.coverUrl !== undefined ? { coverUrl: input.coverUrl } : {}),
        ...(input.instructorName !== undefined ? { instructorName: input.instructorName } : {}),
        ...(input.accessMode !== undefined ? { accessMode: input.accessMode } : {}),
        ...(input.priceUzs !== undefined ? { priceUzs: input.priceUzs } : {}),
        ...(input.priceStars !== undefined ? { priceStars: input.priceStars } : {}),
        ...(input.googlePlayProductId !== undefined ? { googlePlayProductId: input.googlePlayProductId } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      })
      .where(eq(courses.id, id))
      .returning()
    return row ?? null
  },

  async deleteCourse(id: number) {
    const [row] = await db.delete(courses).where(eq(courses.id, id)).returning({ id: courses.id })
    return Boolean(row)
  },

  async getCourseStructure(courseId: number) {
    const [course] = await db.select().from(courses).where(eq(courses.id, courseId)).limit(1)
    if (!course) return null

    const modules = await db
      .select()
      .from(courseModules)
      .where(eq(courseModules.courseId, courseId))
      .orderBy(asc(courseModules.sortOrder), asc(courseModules.id))

    const lessonRows = await db
      .select({ lesson: courseLessons })
      .from(courseLessons)
      .innerJoin(courseModules, eq(courseLessons.moduleId, courseModules.id))
      .where(eq(courseModules.courseId, courseId))
      .orderBy(asc(courseLessons.sortOrder), asc(courseLessons.id))

    const byModule = new Map<number, (typeof courseLessons.$inferSelect)[]>()
    for (const { lesson } of lessonRows) {
      const arr = byModule.get(lesson.moduleId) ?? []
      arr.push(lesson)
      byModule.set(lesson.moduleId, arr)
    }

    return {
      ...course,
      modules: modules.map((m) => ({
        ...m,
        lessons: byModule.get(m.id) ?? [],
      })),
    }
  },

  async createModule(courseId: number, titleUz: string, titleRu: string, sortOrder = 0) {
    const [row] = await db
      .insert(courseModules)
      .values({ courseId, titleUz, titleRu, sortOrder })
      .returning()
    return row
  },

  async updateModule(moduleId: number, input: UpdateModuleInput) {
    const [row] = await db
      .update(courseModules)
      .set({
        ...(input.titleUz !== undefined ? { titleUz: input.titleUz } : {}),
        ...(input.titleRu !== undefined ? { titleRu: input.titleRu } : {}),
        ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      })
      .where(eq(courseModules.id, moduleId))
      .returning()
    return row ?? null
  },

  async deleteModule(moduleId: number) {
    const [row] = await db.delete(courseModules).where(eq(courseModules.id, moduleId)).returning({ id: courseModules.id })
    return Boolean(row)
  },

  async createLesson(input: CreateLessonInput) {
    const [row] = await db
      .insert(courseLessons)
      .values({
        moduleId: input.moduleId,
        titleUz: input.titleUz,
        titleRu: input.titleRu,
        lessonType: input.lessonType,
        isFreePreview: input.isFreePreview ?? false,
        durationSec: input.durationSec ?? 0,
        videoProvider: input.videoProvider ?? null,
        videoProviderId: input.videoProviderId ?? null,
        interactiveRef: input.interactiveRef ?? null,
        quizTopicId: input.quizTopicId ?? null,
        liveRoomId: input.liveRoomId ?? null,
        sortOrder: input.sortOrder ?? 0,
      })
      .returning()
    return row
  },

  async updateLesson(lessonId: number, input: UpdateLessonInput) {
    const [row] = await db
      .update(courseLessons)
      .set({
        ...(input.titleUz !== undefined ? { titleUz: input.titleUz } : {}),
        ...(input.titleRu !== undefined ? { titleRu: input.titleRu } : {}),
        ...(input.lessonType !== undefined ? { lessonType: input.lessonType } : {}),
        ...(input.isFreePreview !== undefined ? { isFreePreview: input.isFreePreview } : {}),
        ...(input.durationSec !== undefined ? { durationSec: input.durationSec } : {}),
        ...(input.videoProvider !== undefined ? { videoProvider: input.videoProvider } : {}),
        ...(input.videoProviderId !== undefined ? { videoProviderId: input.videoProviderId } : {}),
        ...(input.interactiveRef !== undefined ? { interactiveRef: input.interactiveRef } : {}),
        ...(input.quizTopicId !== undefined ? { quizTopicId: input.quizTopicId } : {}),
        ...(input.liveRoomId !== undefined ? { liveRoomId: input.liveRoomId } : {}),
        ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      })
      .where(eq(courseLessons.id, lessonId))
      .returning()
    return row ?? null
  },

  async deleteLesson(lessonId: number) {
    const [row] = await db.delete(courseLessons).where(eq(courseLessons.id, lessonId)).returning({ id: courseLessons.id })
    return Boolean(row)
  },

  async findReadyLiveRecording(roomId: number) {
    const [row] = await db
      .select({
        roomId: liveRooms.id,
        roomTitle: liveRooms.title,
        recordingId: liveRecordings.id,
        r2Key: liveRecordings.r2Key,
      })
      .from(liveRecordings)
      .innerJoin(liveRooms, eq(liveRecordings.roomId, liveRooms.id))
      .where(and(eq(liveRecordings.roomId, roomId), eq(liveRecordings.status, 'ready')))
      .orderBy(desc(liveRecordings.createdAt), desc(liveRecordings.id))
      .limit(1)
    return row ?? null
  },
}
