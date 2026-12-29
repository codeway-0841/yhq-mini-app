import { describe, expect, it } from 'vitest'
import {
  ALL_ORIGINAL_NUX_MESSAGES,
  ORIGINAL_COPY,
  originalStepTitle,
} from '../../../src/features/onboarding/original/original-nux'
import { ORIGINAL_QUESTION_IDS } from '../../../src/features/onboarding/original/original-messages'

describe('Original 1:1 NUX catalog (1b_zp4opr9ln.js)', () => {
  it('contains all 253 original messages and 9 question ids', () => {
    expect(ALL_ORIGINAL_NUX_MESSAGES).toHaveLength(253)
    expect(ORIGINAL_QUESTION_IDS).toEqual([
      'cs-level', 'daily-goal', 'habit-time', 'math-level', 'persona',
      'rux-content', 'school-level', 'today-goal', 'where-to-start',
    ])
  })

  it('maps exact original titles for key onboarding steps', () => {
    expect(originalStepTitle('welcome')).toBe('Hi, I’m Koji!')
    expect(originalStepTitle('subject')).toBe('What do you want to learn first?')
    expect(originalStepTitle('motivation')).toBe('What motivates you to learn?')
    expect(originalStepTitle('voice')).toBe('How do you want me to sound?')
    expect(originalStepTitle('diagnostic_intro')).toBe('Now, tell me if you can solve these next three problems.')
    expect(originalStepTitle('notifications')).toBe('Reach your goal with reminders')
    expect(originalStepTitle('signup')).toBe('Create a free profile to discover your learning plan')
  })

  it('uses strings that exist verbatim in the original catalog', () => {
    const samples = [
      ORIGINAL_COPY.welcome.title,
      ORIGINAL_COPY.subject.title,
      ORIGINAL_COPY.motivation.title,
      ORIGINAL_COPY.voice.title,
      ORIGINAL_COPY.diagnosticIntro,
      ORIGINAL_COPY.notifications.title,
      ...ORIGINAL_COPY.motivation.options,
      ...ORIGINAL_COPY.subGoal.options,
    ]
    for (const s of samples) {
      // Ba'zi asl matnlar `{br}` bilan birlashtirilgan (masalan "Hi, I’m Koji!{br}I’ll be your personal tutor.")
      const found = ALL_ORIGINAL_NUX_MESSAGES.some(
        msg => msg === s || msg.split('{br}').some(part => part.trim() === s),
      )
      expect(found, `Missing original string: ${s}`).toBe(true)
    }
    // Signup ekrani matni ADB WebView dumpidan (b01_d1.txt / s19.txt) olingan
    expect(ORIGINAL_COPY.signup.title).toBe('Create a free profile to discover your learning plan')
  })
})
