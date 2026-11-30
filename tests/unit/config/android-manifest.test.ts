import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DeleteAccountSchema } from '../../../server/modules/users/users.service'

/**
 * AndroidManifest regression-guard ([P1] APK mikrofon permission yo'q edi):
 * WebRTC audio capture WebView'da RECORD_AUDIO runtime permissionni talab qiladi.
 * Manifest'da bo'lmasa mic jim ishlamaydi (APK'da ustoz audiosi/mic muammosi).
 */
describe('AndroidManifest — mic permission', () => {
  const xml = readFileSync(join(__dirname, '../../../android/app/src/main/AndroidManifest.xml'), 'utf8')

  it('RECORD_AUDIO permission bor', () => {
    expect(xml).toContain('android.permission.RECORD_AUDIO')
  })

  it('MODIFY_AUDIO_SETTINGS permission bor (echo/noise yo‘li)', () => {
    expect(xml).toContain('android.permission.MODIFY_AUDIO_SETTINGS')
  })

  it('microphone hardware feature e’lon qilingan (required=false)', () => {
    expect(xml).toContain('android.hardware.microphone')
  })
})

describe('AndroidManifest — live picture-in-picture', () => {
  const xml = readFileSync(join(__dirname, '../../../android/app/src/main/AndroidManifest.xml'), 'utf8')

  it('MainActivity Android PiP imkoniyatini e\'lon qiladi', () => {
    expect(xml).toContain('android:supportsPictureInPicture="true"')
  })
})

describe('Google Play compliance guards', () => {
  const xml = readFileSync(join(__dirname, '../../../android/app/src/main/AndroidManifest.xml'), 'utf8')
  const privacyHtml = readFileSync(join(__dirname, '../../../public/privacy.html'), 'utf8')
  const deleteAccountHtml = readFileSync(join(__dirname, '../../../public/delete-account.html'), 'utf8')

  it('AndroidManifest allowBackup=false (ANDROID-INSECURE-BACKUP)', () => {
    expect(xml).toContain('android:allowBackup="false"')
    expect(xml).not.toContain('android:allowBackup="true"')
  })

  it('ishlatilmaydigan FLASHLIGHT ruxsati olib tashlangan', () => {
    expect(xml).not.toContain('android.permission.FLASHLIGHT')
  })

  it('privacy.html KIVVI (uz.kivvi.app) va delete-account havolasini o\'z ichiga oladi', () => {
    expect(privacyHtml).toContain('KIVVI')
    expect(privacyHtml).toContain('uz.kivvi.app')
    expect(privacyHtml).toContain('/delete-account.html')
    expect(privacyHtml).not.toContain('KIWI')
  })

  it('delete-account.html mavjud va uz.kivvi.app uchun yozilgan', () => {
    expect(deleteAccountHtml).toContain('KIVVI')
    expect(deleteAccountHtml).toContain('uz.kivvi.app')
  })

  it('DeleteAccountSchema faqat confirm=DELETE qiymatini qabul qiladi', () => {
    expect(DeleteAccountSchema.safeParse({ confirm: 'DELETE' }).success).toBe(true)
    expect(DeleteAccountSchema.safeParse({ confirm: 'yes' }).success).toBe(false)
    expect(DeleteAccountSchema.safeParse({}).success).toBe(false)
  })
})
