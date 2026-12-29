/**
 * Rasmiy Brilliant Android 10.23.0 native landing matnlari.
 * JADX: resources/res/values/strings.xml, defpackage/mi5.java, defpackage/s01_after_learner.txt (ADB).
 * KIVVI o'zbek/rus interfeysida ishlatilmaydi — 1:1 moslik va ixtiyoriy
 * English/WebView rejimi uchunReferences sifatida saqlanadi.
 */
export const ANDROID_NATIVE_LANDING = {
  title: 'Your personal tutor for math and coding',
  subtitle:
    'Start from scratch, work through homework, and prepare for tests with Koji - your visual, interactive tutor',
  buttons: {
    learner: "I'm a learner",
    parentOrTeacher: "I'm a parent or teacher",
    existingUser: 'Existing user?',
    signIn: 'Sign in',
    continue: 'Continue',
  },
} as const

/** APK res/raw/ dan KIVVI public/brilliant/ ga ko'chirilgan Rive fayllari. */
export const ANDROID_NATIVE_RIVE_ASSETS = [
  'koji_speech_apr_22_26.riv',
  'lesson_loader_apr_13_26.riv',
  'post_checkout_apr_01_26.riv',
  'practice_tray_sep_30_2026.riv',
  'push_opt_in_apr_22_26.riv',
  'rux_long_apr_22_26.riv',
  'rux_short_apr_22_26.riv',
] as const

export function androidNativeRiveUrl(name: (typeof ANDROID_NATIVE_RIVE_ASSETS)[number]): string {
  return `/brilliant/${name}`
}
