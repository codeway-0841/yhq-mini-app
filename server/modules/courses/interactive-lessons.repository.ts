/**
 * Umumiy interaktiv darslar (Brilliant-style) — DB qatlami.
 * ai-courses.repository.ts atomik coin-mint CTE pattern'ini qayta ishlatadi:
 * 1 user + 1 dars = 1 yozuv (ON CONFLICT DO NOTHING) → parallel complete'lar
 * serialize bo'ladi, replay saqlangan grading + coinsAwarded=0 qaytaradi.
 */

import { and, eq, sql } from 'drizzle-orm'
import { db, executeRows } from '../../db/connection'
import { courseInteractivePayloads, courseInteractiveCompletions } from '../../schema'
import {
  AI_COURSE_COINS_PER_LESSON,
  AI_COURSE_LEDGER_REASON,
  aiCourseLedgerRef,
  type AiCourseAnswers,
  type AiCourseGrading,
  type AiCourseLesson,
} from '../../../shared/ai-courses'

export interface InteractiveCompletionResult {
  duplicate: boolean
  grading: AiCourseGrading
  coinsAwarded: number
  balance: number
}

export const interactiveLessonsRepository = {
  /** Javob kalitlari BILAN server payloadi — router'dan tashqariga chiqmaydi. */
  async getPayload(lessonId: number): Promise<AiCourseLesson | null> {
    const [row] = await db
      .select({ payload: courseInteractivePayloads.payload })
      .from(courseInteractivePayloads)
      .where(eq(courseInteractivePayloads.lessonId, lessonId))
      .limit(1)
    return row?.payload ?? null
  },

  /** Faqat o'z egasining saqlangan grading'i (GET interactive uchun). */
  async getGrading(userId: string, lessonId: number): Promise<AiCourseGrading | null> {
    const [row] = await db
      .select({ grading: courseInteractiveCompletions.grading })
      .from(courseInteractiveCompletions)
      .where(and(
        eq(courseInteractiveCompletions.userId, userId),
        eq(courseInteractiveCompletions.lessonId, lessonId),
      ))
      .limit(1)
    return row?.grading ?? null
  },

  /** Yakunlash + coin mint + progress — BITTA atomik CTE. */
  async completeLesson(input: {
    courseId: number
    lessonId: number
    userId: string
    answers: AiCourseAnswers
    grading: AiCourseGrading
    clientToken: string
  }): Promise<InteractiveCompletionResult> {
    const passed = input.grading.passed === true
    const coins = passed ? AI_COURSE_COINS_PER_LESSON : 0
    const refId = aiCourseLedgerRef(input.courseId, String(input.lessonId), input.userId)
    const rows = await executeRows<{
      inserted_grading: AiCourseGrading | null
      coins_awarded: number | null
      balance: number
    }>(sql`
      WITH completion AS (
        INSERT INTO course_interactive_completions
          (user_id, lesson_id, answers, grading, score_correct, score_total, coins_awarded, client_token)
        VALUES (
          ${input.userId}, ${input.lessonId},
          ${JSON.stringify(input.answers)}::jsonb, ${JSON.stringify(input.grading)}::jsonb,
          ${input.grading.correctCount}::int, ${input.grading.totalCount}::int,
          ${coins}::int, ${input.clientToken}
        )
        ON CONFLICT DO NOTHING
        RETURNING grading, coins_awarded
      ), ledger AS (
        INSERT INTO coin_transactions (user_id, delta, reason, ref_id)
        SELECT ${input.userId}, ${coins}::int, ${AI_COURSE_LEDGER_REASON}, ${refId}
        WHERE EXISTS (SELECT 1 FROM completion)
          AND ${coins}::int > 0
          AND EXISTS (SELECT 1 FROM users WHERE id = ${input.userId})
        ON CONFLICT DO NOTHING
        RETURNING id
      ), award AS (
        INSERT INTO user_coins (user_id, balance, updated_at)
        SELECT ${input.userId}, ${coins}::int, now()
        WHERE EXISTS (SELECT 1 FROM ledger) AND ${coins}::int > 0
          AND EXISTS (SELECT 1 FROM users WHERE id = ${input.userId})
        ON CONFLICT (user_id) DO UPDATE SET
          balance = user_coins.balance + ${coins}::int,
          updated_at = now()
        RETURNING balance
      ), progress AS (
        INSERT INTO course_lesson_progress (user_id, lesson_id, watched_sec, completed_at, updated_at)
        SELECT ${input.userId}, ${input.lessonId}, 0, now(), now()
        WHERE EXISTS (SELECT 1 FROM completion) AND ${passed}
        ON CONFLICT (user_id, lesson_id) DO UPDATE SET
          completed_at = COALESCE(course_lesson_progress.completed_at, now()),
          updated_at = now()
        RETURNING lesson_id
      )
      SELECT
        (SELECT grading FROM completion) AS inserted_grading,
        (SELECT coins_awarded FROM completion) AS coins_awarded,
        COALESCE(
          (SELECT balance::int FROM award),
          (SELECT balance::int FROM user_coins WHERE user_id = ${input.userId}),
          0
        ) AS balance
    `)

    const row = rows[0]
    if (row?.inserted_grading) {
      return {
        duplicate: false,
        grading: row.inserted_grading,
        coinsAwarded: Number(row.coins_awarded ?? 0),
        balance: Number(row.balance ?? 0),
      }
    }

    // Replay (PK yoki clientToken conflict): saqlangan grading, qo'shimcha coin yo'q.
    const stored = await executeRows<{ grading: AiCourseGrading }>(sql`
      SELECT grading FROM course_interactive_completions
      WHERE user_id = ${input.userId}
        AND (lesson_id = ${input.lessonId} OR client_token = ${input.clientToken})
      ORDER BY (lesson_id = ${input.lessonId}) DESC
      LIMIT 1
    `)
    if (!stored[0]) throw new Error('Interactive lesson completion failed')
    return {
      duplicate: true,
      grading: stored[0].grading,
      coinsAwarded: 0,
      balance: Number(row?.balance ?? 0),
    }
  },
}
