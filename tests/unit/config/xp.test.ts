/**
 * XP konfiguratsiyasi — XP qiymatlari va kunlik coin shifti.
 * Bu qiymatlar server (recordAnswer) va client uchun YAGONA manba.
 */
import { describe, it, expect } from 'vitest'
import {
  XP_FIRST_CORRECT, XP_MISTAKE_FIXED, XP_WRONG, XP_DAILY_CAP, COINS_DAILY_ANSWER_CAP,
} from '../../../shared/xp'

describe('XP qiymatlari', () => {
  it('test savoli to\'g\'ri = 1 XP, xatoni tuzatish = 1 XP, xato = 0 (ataylab xato eksploit yo\'q)', () => {
    expect(XP_FIRST_CORRECT).toBe(1)
    expect(XP_MISTAKE_FIXED).toBe(XP_FIRST_CORRECT)
    expect(XP_WRONG).toBe(0)
  })

  it('kunlik XP limiti o\'chirilgan (null), coin shifti esa faol', () => {
    expect(XP_DAILY_CAP).toBeNull()
    expect(COINS_DAILY_ANSWER_CAP).toBeGreaterThan(0)
  })
})
