import { describe, expect, it } from 'vitest'
import {
  AiCoursePayloadSchema,
  gradeCoursePractices,
  isLessonFullyAnswered,
  toPublicCoursePayload,
  type AiCourseAnswers,
  type AiCoursePayload,
} from '../../shared/ai-courses'
import { INTERACTIVE_COURSE } from '../../server/interactive-course-content'

const payload: AiCoursePayload = {
  version: 1,
  outcomes: INTERACTIVE_COURSE.outcomes,
  sections: INTERACTIVE_COURSE.sections,
}

function answersForPractice(practices: AiCoursePayload['sections'][number]['lessons'][number]['practices']): AiCourseAnswers {
  const answers: AiCourseAnswers = { flashcard: {}, mcq: {}, cloze: {}, order: {} }
  for (const p of practices) {
    if (p.kind === 'mcq') answers.mcq[p.id] = p.correctOptionId
    if (p.kind === 'cloze') {
      answers.cloze[p.id] = Object.fromEntries(p.blanks.map((b) => [b.id, b.answer]))
    }
    if (p.kind === 'order') answers.order[p.id] = p.steps.map((s) => s.id)
    if (p.kind === 'flashcard') answers.flashcard[p.id] = 'known'
  }
  return answers
}

describe('interactive course content (1 full Uzbek course)', () => {
  it('passes the canonical payload schema and has 7 sections / 31 lessons', () => {
    expect(AiCoursePayloadSchema.safeParse(payload).success).toBe(true)
    expect(payload.sections).toHaveLength(7)
    expect(payload.sections.reduce((n, s) => n + s.lessons.length, 0)).toBe(31)
  })

  it('never exposes answer keys in the public payload', () => {
    const pub = toPublicCoursePayload(payload)
    const pubStr = JSON.stringify(pub)
    expect(pubStr).not.toContain('correctOptionId')
    expect(pubStr).not.toContain('"answer":')
  })

  it('grades every lesson correctly with server-side answers', () => {
    for (const section of payload.sections) {
      for (const lesson of section.lessons) {
        const answers = answersForPractice(lesson.practices)
        expect(isLessonFullyAnswered(lesson.practices, answers)).toBe(true)
        expect(gradeCoursePractices(lesson.practices, answers).passed).toBe(true)
      }
    }
  })

  it('rejects an incomplete submission', () => {
    const lesson = payload.sections[0]!.lessons[0]!
    expect(isLessonFullyAnswered(lesson.practices, { flashcard: {}, mcq: {}, cloze: {}, order: {} })).toBe(false)
  })
})
