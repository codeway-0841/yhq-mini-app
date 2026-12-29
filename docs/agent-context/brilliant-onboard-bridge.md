# Brilliant Android 10.23.0 — `brilliantBridge` protokoli (JADX)

Manba: `org.brilliant.android` v10.23.0 (`base.apk`, JADX 1.5.6 dekompilyatsiyasi).
Kod manbalari: `defpackage/yz0.java`, `k07.java`, `wj7.java`, `e36.java`, `rg7.java`, `m17.java`, `vi7.java`, `ng7.java`, `gh7.java`, `wg7.java`, `zh7.java`, `ki7.java`, `hi7.java`, `sh7.java`.

## 1. WebView URL
`defpackage/wj7.java:29`:
```
https://brilliant.org/welcome/?cta_persona=learner&auto_nux=true
https://brilliant.org/welcome/?cta_persona=parent_teacher&auto_nux=true
```
`auto_nux=true` faqat `autoNux` bo'lganda qo'shiladi. Boshlang'ich persona tanlash (native landing) `mi5.java`: `Learner` ("I'm a learner"), `ParentOrTeacher` ("I'm a parent or teacher"), `ExistingUser`, `SignIn`, `Continue`.

## 2. JS Bridge
`yz0.java:31`: `addJavascriptInterface(..., "brilliantBridge")`
`k07.java`:
```java
@JavascriptInterface public void postMessage(String json)
@JavascriptInterface public void send(String json)  // postMessage ga delegatsiya
```
WebView → Native: `window.brilliantBridge.postMessage(JSON.stringify({ event, payload }))`
Native → WebView: `evaluateJavascript("window.postMessage(...)")` / response callback (`t07`: `{ event, data, request }`).

## 3. NUX hodisalari (`rg7.java`)
| `event` | Javob | Ma'nosi |
|---|---|---|
| `handshake` | `HandshakeResponse` | init: safeAreaInsets, notificationPermission, rating |
| `nux.ready` | `InitResult` | WebView tayyor, native init ma'lumotlari |
| `nux.close` | — | onboarding yopildi (`CloseDestination`) |
| `nux.clickedSignIn` | — | «Sign in» bosildi |
| `nux.userAuthenticated` | — | foydalanuvchi tizimga kirdi (`WebAuthenticationInfo`) |
| `showSocialAuth` | `SocialAuthResult` | Apple/Google orqali kirish |
| `showNotificationPrompt` | `NotificationPermission` | bildirishnoma ruxsati |
| `showRatingPrompt` | `Rating` | ilovani baholash so'rovi |
| `showNativePaywall` | (handled) | native obuna ekrani |
| `showBugReport` | (handled) | xato hisoboti |
| `vibrate` | (handled) | `VibrationType` |
| `logEvent` | — | analitika hodisasi |

## 4. Ma'lumot tuzilmalari (kotlinx.serialization)
- `SafeAreaInsets`: `{ top, right, bottom, left }` (4 string)
- `NotificationPermission`: boolean (`granted`)
- `Rating`: `{ ... }` (ro'yxat/flaglar)
- `InitResult` / `HandshakeResponse`: `{ safeAreaInsets, notificationPermission, rating }`
- `CloseDestination.FirstContent`: `{ ..., type: "lesson" | "level_check" | "practice", ... }`
- `SocialAuthInfo`: `{ provider: "apple" | "google" }`
- `SocialAuthResult`: `{ authResult: "success" | "failed" | "needs_more_info", personalInfo?, failureReason?: "email_already_in_use" }`
- `WebAuthenticationInfo`: `{ method: "signup" | "login", destination: "home" | "nux" }`
- `VibrationType`: `{ type, ... }`
- `LogEntry`: `{ tag, message }`

## 5. KIVVI dagi rejim
`?onboardMode=webview` yoki `VITE_ONBOARD_WEBVIEW=1` bo'lganda va Android nativ plugin mavjud bo'lsa, `BrilliantOnboardPlugin` shu WebView ni ochadi; aks holda mavjud native React onboarding ishlaydi (hech qanday regressiya yo'q).
