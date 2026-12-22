import type { CourseAccessMode, CourseLessonType } from '../../schema'

export interface UserCourseAccess {
  hasPro: boolean
  hasEntitlement: boolean
}

export interface PublicCourseSummary {
  id: number
  slug: string
  subjectId: string | null
  titleUz: string
  titleRu: string
  subtitleUz: string
  subtitleRu: string
  coverUrl: string | null
  instructorName: string
  accessMode: CourseAccessMode
  priceUzs: number
  priceStars: number
  googlePlayProductId: string | null
  sortOrder: number
}

export interface PublicCourseLesson {
  id: number
  moduleId: number
  titleUz: string
  titleRu: string
  lessonType: CourseLessonType
  isFreePreview: boolean
  durationSec: number
  sortOrder: number
}

export interface PublicCourseModule {
  id: number
  titleUz: string
  titleRu: string
  sortOrder: number
  lessons: PublicCourseLesson[]
}

export interface PublicCourseDetail extends PublicCourseSummary {
  modules: PublicCourseModule[]
}

/** Hybrid monetizatsiya qoidasi: kursga umumiy kirish huquqi. */
export function canAccessCourse(
  accessMode: CourseAccessMode,
  access: UserCourseAccess,
): boolean {
  switch (accessMode) {
    case 'free':
      return true
    case 'pro':
      return access.hasPro
    case 'paid':
      return access.hasEntitlement
    case 'pro_or_paid':
      return access.hasPro || access.hasEntitlement
  }
}

/** Darsga kirish huquqi: bepul preview barcha nashr qilingan kurslarda ochiq. */
export function canAccessLesson(
  accessMode: CourseAccessMode,
  isFreePreview: boolean,
  access: UserCourseAccess,
): boolean {
  if (isFreePreview) return true
  return canAccessCourse(accessMode, access)
}

/** Public katalog uchun xavfsiz kurs proyeksiyasi. */
export function toPublicCourseSummary(row: PublicCourseSummary): PublicCourseSummary {
  return {
    id: row.id,
    slug: row.slug,
    subjectId: row.subjectId,
    titleUz: row.titleUz,
    titleRu: row.titleRu,
    subtitleUz: row.subtitleUz,
    subtitleRu: row.subtitleRu,
    coverUrl: row.coverUrl,
    instructorName: row.instructorName,
    accessMode: row.accessMode,
    priceUzs: row.priceUzs,
    priceStars: row.priceStars,
    googlePlayProductId: row.googlePlayProductId,
    sortOrder: row.sortOrder,
  }
}

/** Public katalog uchun xavfsiz dars proyeksiyasi (videoProviderId hech qachon chiqmaydi). */
export function toPublicCourseLesson(row: PublicCourseLesson): PublicCourseLesson {
  return {
    id: row.id,
    moduleId: row.moduleId,
    titleUz: row.titleUz,
    titleRu: row.titleRu,
    lessonType: row.lessonType,
    isFreePreview: row.isFreePreview,
    durationSec: row.durationSec,
    sortOrder: row.sortOrder,
  }
}
