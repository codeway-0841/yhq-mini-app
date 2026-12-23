/**
 * Idempotent flagship course seed (YHQ Video + Interaktiv Kurs).
 * Qayta-qayta yurgizilsa ham dublikat yaratmaydi (slug bo'yicha tekshiradi).
 *
 * Run: npx tsx scripts/seed-sample-course.ts
 */
import 'dotenv/config'
import { and, asc, eq, isNull } from 'drizzle-orm'
import { db } from '../server/db/connection'
import { courses, courseModules, courseLessons } from '../server/schema'

const COURSE_SLUG = 'yhq-video-kurs'
const SAMPLE_YOUTUBE_ID = 'zsCGS-Yzjnw'
const SAMPLE_COVER_URL = `https://i.ytimg.com/vi/${SAMPLE_YOUTUBE_ID}/hqdefault.jpg`

async function main() {
  const [existing] = await db.select().from(courses).where(eq(courses.slug, COURSE_SLUG)).limit(1)
  if (existing) {
    if (!existing.coverUrl) {
      await db.update(courses).set({ coverUrl: SAMPLE_COVER_URL }).where(eq(courses.id, existing.id))
    }
    const [firstMod] = await db
      .select()
      .from(courseModules)
      .where(eq(courseModules.courseId, existing.id))
      .orderBy(asc(courseModules.sortOrder), asc(courseModules.id))
      .limit(1)
    if (firstMod) {
      const [firstVideo] = await db
        .select()
        .from(courseLessons)
        .where(
          and(
            eq(courseLessons.moduleId, firstMod.id),
            eq(courseLessons.lessonType, 'video'),
            isNull(courseLessons.videoProviderId),
          ),
        )
        .orderBy(asc(courseLessons.sortOrder), asc(courseLessons.id))
        .limit(1)
      if (firstVideo) {
        await db
          .update(courseLessons)
          .set({ videoProvider: 'youtube', videoProviderId: SAMPLE_YOUTUBE_ID })
          .where(eq(courseLessons.id, firstVideo.id))
        console.log(`Attached YouTube video '${SAMPLE_YOUTUBE_ID}' to existing lesson id=${firstVideo.id}.`)
        return
      }
    }
    console.log(`Course '${COURSE_SLUG}' already exists (id=${existing.id}) — up to date.`)
    return
  }

  const [course] = await db
    .insert(courses)
    .values({
      slug: COURSE_SLUG,
      subjectId: 'yhq',
      titleUz: 'YHQ To‘liq Video va Interaktiv Kurs',
      titleRu: 'Полный видео- и интерактивный курс ПДД',
      subtitleUz: '0 dan rasmiy imtihongacha: qisqa video tahlillar, interaktiv mashqlar va mavzu testlari.',
      subtitleRu: 'С нуля до официального экзамена: короткие видеоразборы, интерактивная практика и тесты.',
      coverUrl: 'https://i.ytimg.com/vi/zsCGS-Yzjnw/hqdefault.jpg',
      instructorName: 'KIVVI Ekspertlar jamoasi',
      accessMode: 'pro_or_paid',
      priceUzs: 149_000,
      priceStars: 250,
      googlePlayProductId: 'kivvi_course_yhq_video',
      status: 'published',
      sortOrder: 1,
    })
    .returning()

  const [mod1] = await db
    .insert(courseModules)
    .values({
      courseId: course.id,
      titleUz: '1-modul: Yo‘l belgilari va asoslar',
      titleRu: 'Модуль 1: Дорожные знаки и основы',
      sortOrder: 1,
    })
    .returning()

  const [mod2] = await db
    .insert(courseModules)
    .values({
      courseId: course.id,
      titleUz: '2-modul: Chorrahalar va imtihon strategiyasi',
      titleRu: 'Модуль 2: Перекрёстки и стратегия экзамена',
      sortOrder: 2,
    })
    .returning()

  await db.insert(courseLessons).values([
    {
      moduleId: mod1.id,
      titleUz: 'Kirish: Imtihondan birinchi urinishda o‘tish tizimi',
      titleRu: 'Введение: Система сдачи экзамена с первой попытки',
      lessonType: 'video',
      isFreePreview: true,
      durationSec: 420,
      videoProvider: 'youtube',
      videoProviderId: 'zsCGS-Yzjnw',
      sortOrder: 1,
    },
    {
      moduleId: mod1.id,
      titleUz: 'Interaktiv darslik: Ogohlantiruvchi belgilar',
      titleRu: 'Интерактивный урок: Предупреждающие знаки',
      lessonType: 'interactive',
      isFreePreview: true,
      durationSec: 360,
      interactiveRef: '/darslik',
      sortOrder: 2,
    },
    {
      moduleId: mod2.id,
      titleUz: 'Tartibga solinmagan chorrahalarda ustunlik',
      titleRu: 'Приоритет на нерегулируемых перекрёстках',
      lessonType: 'video',
      isFreePreview: false,
      durationSec: 780,
      sortOrder: 1,
    },
    {
      moduleId: mod2.id,
      titleUz: 'Mavzu bo‘yicha amaliy test',
      titleRu: 'Практический тест по теме',
      lessonType: 'quiz',
      isFreePreview: false,
      durationSec: 600,
      quizTopicId: 1,
      sortOrder: 2,
    },
  ])

  console.log(`Seeded flagship course '${COURSE_SLUG}' (id=${course.id}) with 2 modules and 4 lessons.`)
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
