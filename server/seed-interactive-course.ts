/**
 * 1 ta o'zbekcha Brilliant-uslubidagi interaktiv kursni DB ga yuklaydi.
 * Idempotent: slug / sortOrder bo'yicha qayta ishga tushirish xavfsiz.
 *
 * Ishga tushirish: npx tsx server/seed-interactive-course.ts
 */
import 'dotenv/config'
import { asc, eq } from 'drizzle-orm'
import { db } from './db/connection'
import { courses, courseModules, courseLessons, courseInteractivePayloads } from './schema'
import { AiCourseLessonSchema } from '../shared/ai-courses'
import { INTERACTIVE_COURSE } from './interactive-course-content'

async function main() {
  const content = INTERACTIVE_COURSE
  const [existing] = await db.select({ id: courses.id }).from(courses)
    .where(eq(courses.slug, content.slug)).limit(1)
  let courseId = existing?.id

  if (!courseId) {
    const [created] = await db.insert(courses).values({
      slug: content.slug,
      subjectId: null,
      titleUz: content.titleUz,
      titleRu: content.titleRu,
      subtitleUz: content.subtitleUz,
      subtitleRu: content.subtitleRu,
      instructorName: content.instructorName,
      accessMode: 'free',
      priceUzs: 0,
      priceStars: 0,
      status: 'published',
      sortOrder: 100,
    }).returning({ id: courses.id })
    courseId = created.id
  } else {
    await db.update(courses).set({
      titleUz: content.titleUz,
      titleRu: content.titleRu,
      subtitleUz: content.subtitleUz,
      subtitleRu: content.subtitleRu,
      status: 'published',
    }).where(eq(courses.id, courseId))
  }

  const existingModules = await db.select().from(courseModules)
    .where(eq(courseModules.courseId, courseId)).orderBy(asc(courseModules.sortOrder))

  let lessonCount = 0
  for (const section of content.sections) {
    let moduleId = existingModules[section.ord]?.id
    if (!moduleId) {
      const [created] = await db.insert(courseModules).values({
        courseId,
        titleUz: section.title,
        titleRu: section.title,
        sortOrder: section.ord,
      }).returning({ id: courseModules.id })
      moduleId = created.id
      existingModules[section.ord] = { id: moduleId, courseId, titleUz: section.title, titleRu: section.title, sortOrder: section.ord, createdAt: new Date() }
    } else {
      await db.update(courseModules).set({
        titleUz: section.title,
        titleRu: section.title,
      }).where(eq(courseModules.id, moduleId))
    }

    const existingLessons = await db.select().from(courseLessons)
      .where(eq(courseLessons.moduleId, moduleId)).orderBy(asc(courseLessons.sortOrder))

    for (const lesson of section.lessons) {
      const parsed = AiCourseLessonSchema.parse(lesson)
      let lessonDbId = existingLessons[lesson.ord]?.id
      if (!lessonDbId) {
        const [created] = await db.insert(courseLessons).values({
          moduleId,
          titleUz: parsed.title,
          titleRu: parsed.title,
          lessonType: 'interactive',
          isFreePreview: lessonCount < 2,
          durationSec: 180,
          interactiveRef: 'brilliant-style',
          sortOrder: lesson.ord,
        }).returning({ id: courseLessons.id })
        lessonDbId = created.id
      } else {
        await db.update(courseLessons).set({
          titleUz: parsed.title,
          titleRu: parsed.title,
          lessonType: 'interactive',
          interactiveRef: 'brilliant-style',
        }).where(eq(courseLessons.id, lessonDbId))
      }

      await db.insert(courseInteractivePayloads).values({ lessonId: lessonDbId, payload: parsed })
        .onConflictDoUpdate({ target: courseInteractivePayloads.lessonId, set: { payload: parsed } })
      lessonCount++
    }
  }
  console.log(`✅ Interactive course seeded: ${content.slug} (courseId=${courseId}, lessons=${lessonCount})`)
}

main().catch((error) => {
  console.error('❌ Seed failed:', error)
  process.exit(1)
})
