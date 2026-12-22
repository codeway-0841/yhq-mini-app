/**
 * Idempotent flagship course seed (YHQ Video + Interaktiv Kurs).
 * Qayta-qayta yurgizilsa ham dublikat yaratmaydi (slug bo'yicha tekshiradi).
 *
 * Run: npx tsx scripts/seed-sample-course.ts
 */
import 'dotenv/config'
import { eq } from 'drizzle-orm'
import { db } from '../server/db/connection'
import { courses, courseModules, courseLessons } from '../server/schema'

const COURSE_SLUG = 'yhq-video-kurs'

async function main() {
  const [existing] = await db.select().from(courses).where(eq(courses.slug, COURSE_SLUG)).limit(1)
  if (existing) {
    console.log(`Course '${COURSE_SLUG}' already exists (id=${existing.id}) — skipping seed.`)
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
