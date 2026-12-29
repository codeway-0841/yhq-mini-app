import { describe, expect, it } from 'vitest'
import {
  BRIDGE_GLOBAL,
  NUX_EVENTS,
  buildBrilliantOnboardUrl,
  defaultInitResult,
  parseBridgeMessage,
} from '../../../src/features/onboarding/bridge/protocol'
import {
  ANDROID_NATIVE_LANDING,
  ANDROID_NATIVE_RIVE_ASSETS,
  androidNativeRiveUrl,
} from '../../../src/features/onboarding/bridge/android-native-strings'

describe('Brilliant Android onboarding bridge protocol', () => {
  it('builds the exact Android 10.23.0 onboarding URL', () => {
    expect(buildBrilliantOnboardUrl('learner', true)).toBe(
      'https://brilliant.org/welcome/?cta_persona=learner&auto_nux=true',
    )
    expect(buildBrilliantOnboardUrl('parent_teacher', false)).toBe(
      'https://brilliant.org/welcome/?cta_persona=parent_teacher',
    )
  })

  it('matches the JADX bridge global name', () => {
    expect(BRIDGE_GLOBAL).toBe('brilliantBridge')
  })

  it('parses known NUX events and rejects unknown/malformed ones', () => {
    expect(parseBridgeMessage(JSON.stringify({ event: NUX_EVENTS.READY, payload: { x: 1 } })))
      .toEqual({ event: 'nux.ready', payload: { x: 1 } })
    expect(parseBridgeMessage('not json')).toBeNull()
    expect(parseBridgeMessage(JSON.stringify({ event: 'unknown.event' }))).toBeNull()
    expect(parseBridgeMessage(JSON.stringify({ payload: {} }))).toBeNull()
  })

  it('provides default init result payload', () => {
    const init = defaultInitResult()
    expect(init.safeAreaInsets).toEqual({ top: '0px', right: '0px', bottom: '0px', left: '0px' })
    expect(init.notificationPermission).toBe(false)
  })

  it('matches JADX-extracted native landing strings and Rive assets', () => {
    expect(ANDROID_NATIVE_LANDING.title).toBe('Your personal tutor for math and coding')
    expect(ANDROID_NATIVE_LANDING.buttons.learner).toBe("I'm a learner")
    expect(ANDROID_NATIVE_LANDING.buttons.parentOrTeacher).toBe("I'm a parent or teacher")
    expect(ANDROID_NATIVE_RIVE_ASSETS).toHaveLength(7)
    expect(androidNativeRiveUrl('koji_speech_apr_22_26.riv')).toBe(
      '/brilliant/koji_speech_apr_22_26.riv',
    )
  })
})
