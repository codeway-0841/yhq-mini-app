import { describe, expect, it } from 'vitest'
import {
  AI_COURSE_COINS_PER_LESSON,
  AI_COURSE_LEDGER_REASON,
  AiCourseAnswersSchema,
  AiCourseCompleteSchema,
  AiCourseLessonSchema,
  aiCourseLedgerRef,
  gradeCoursePractices,
  isLessonFullyAnswered,
  shuffleSeeded,
  toPublicCourseLesson,
  type AiCourseAnswers,
  type AiCourseLesson,
} from '../../shared/ai-courses'

const lesson: AiCourseLesson = AiCourseLessonSchema.parse({
  id: 'l1',
  ord: 0,
  title: 'Energiya va impuls',
  tldr: 'Energiya va impuls har xil fizik kattaliklar, lekin ular bir-biri bilan bog\'liq.',
  pages: [{ kind: 'text', heading: 'Kirish', body: 'Energiya — jismning ish bajarish qobiliyati o\'lchovi.' }],
  practices: [
    { kind: 'flashcard', id: 'fc1', prompt: 'Energiya nima?', answer: 'Ish bajarish qobiliyati' },
    {
      kind: 'mcq', id: 'mcq1', prompt: 'Energiyaning SI birligi nima?',
      options: [{ id: 'a', text: 'Joul' }, { id: 'b', text: 'Vatt' }, { id: 'c', text: 'Nyuton' }],
      correctOptionId: 'a',
    },
    {
      kind: 'cloze', id: 'cloze1', prompt: 'Bo\'sh joyni to\'ldiring',
      template: '{{c1}} = massa * tezlik',
      blanks: [{ id: 'c1', answer: 'Impuls' }],
      pool: ['Impuls', 'Vatt', 'Joul'],
    },
    {
      kind: 'order', id: 'order1', prompt: 'Bosqichlarni tartiblang',
      steps: [
        { id: 's1', text: 'Birinchi bosqich' },
        { id: 's2', text: 'Ikkinchi bosqich' },
        { id: 's3', text: 'Uchinchi bosqich' },
      ],
    },
  ],
  knowledgeCards: [{ id: 'k1', title: 'Asosiy qonun', body: 'Impuls massa va tezlik ko\'paytmasiga teng.' }],
})

const correctAnswers: AiCourseAnswers = {
  flashcard: { fc1: 'known' },
  mcq: { mcq1: 'a' },
  cloze: { cloze1: { c1: 'Impuls!' } },
  order: { order1: ['s1', 's2', 's3'] },
}

describe('interactive lesson public payload', () => {
  it('strips correctOptionId and cloze answers, shuffles order steps', () => {
    const original = JSON.stringify(lesson)
    const pub = toPublicCourseLesson(lesson)
    const [fc, mcq, cloze, order] = pub.practices

    expect(fc.kind).toBe('flashcard')
    expect(mcq.kind).toBe('mcq')
    expect(cloze.kind).toBe('cloze')
    expect(order.kind).toBe('order')
    if (mcq.kind !== 'mcq' || cloze.kind !== 'cloze' || order.kind !== 'order') return

    expect('correctOptionId' in mcq).toBe(false)
    expect(mcq.options.map((o) => o.id)).toEqual(
      shuffleSeeded(lesson.practices[1].kind === 'mcq' ? lesson.practices[1].options : [], 'mcq:mcq1').map((o) => o.id),
    )
    expect(cloze.blanks).toEqual([{ id: 'c1' }])
    expect(cloze.pool).toEqual(shuffleSeeded(
      lesson.practices[2].kind === 'cloze' ? lesson.practices[2].pool : [], 'cloze:cloze1',
    ))
    expect(order.steps.map((s) => s.id)).toEqual(
      shuffleSeeded(lesson.practices[3].kind === 'order' ? lesson.practices[3].steps : [], 'order:order1').map((s) => s.id),
    )
    expect(JSON.stringify(pub)).not.toContain('"correctOptionId"')
    expect(JSON.stringify(pub)).not.toContain('"answer":"Impuls"')
    expect(JSON.stringify(lesson)).toBe(original)
  })
})

describe('interactive lesson grading', () => {
  it('grades all four practice types on complete answers', () => {
    expect(isLessonFullyAnswered(lesson.practices, correctAnswers)).toBe(true)
    expect(gradeCoursePractices(lesson.practices, correctAnswers)).toEqual({
      perTask: {
        fc1: { correct: true },
        mcq1: { correct: true },
        cloze1: { correct: true },
        order1: { correct: true },
      },
      correctCount: 4,
      totalCount: 4,
      passed: true,
    })
  })

  it('rejects incomplete answers before grading', () => {
    const missing = AiCourseAnswersSchema.parse({
      ...correctAnswers,
      cloze: { cloze1: {} },
      order: { order1: ['s1', 's2'] },
    })
    expect(isLessonFullyAnswered(lesson.practices, missing)).toBe(false)
    expect(gradeCoursePractices(lesson.practices, missing).passed).toBe(false)
  })

  it('requires all objective practices correct, but not flashcard self-report', () => {
    const wrongMcq = gradeCoursePractices(lesson.practices, {
      ...correctAnswers, mcq: { mcq1: 'b' },
    })
    expect(wrongMcq.passed).toBe(false)
    expect(wrongMcq.correctCount).toBe(3)

    const unknownCard = gradeCoursePractices(lesson.practices, {
      ...correctAnswers, flashcard: { fc1: 'unknown' },
    })
    expect(unknownCard.passed).toBe(true)
    expect(unknownCard.correctCount).toBe(3)
  })
})

describe('interactive completion contract', () => {
  it('validates clientToken and produces a stable coin ledger reference', () => {
    expect(() => AiCourseCompleteSchema.parse({ answers: {}, clientToken: 'short' })).toThrow()
    const parsed = AiCourseCompleteSchema.parse({ answers: correctAnswers, clientToken: 'retry-token-123' })
    expect(parsed.clientToken).toBe('retry-token-123')
    expect(AI_COURSE_LEDGER_REASON).toBe('ai_course')
    expect(AI_COURSE_COINS_PER_LESSON).toBeGreaterThan(0)
    expect(aiCourseLedgerRef(7, '42', 'u1')).toBe('ai_course:7:42:u1')
    expect(aiCourseLedgerRef(7, '42', 'u1')).toBe(aiCourseLedgerRef(7, '42', 'u1'))
    expect(aiCourseLedgerRef(7, '42', 'u2')).not.toBe(aiCourseLedgerRef(7, '42', 'u1'))
  })

  it('produces identical grading on replay of the same answers', () => {
    const first = gradeCoursePractices(lesson.practices, correctAnswers)
    const replay = gradeCoursePractices(lesson.practices, correctAnswers)
    expect(replay).toEqual(first)
    expect(replay.passed).toBe(true)
  })
})
