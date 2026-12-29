# JADX: Brilliant Android onboarding ↔ KIVVI tadbiqi

## 1. «Brilliant APK JADX da tushunarlimi?»

**Qisman tushunarli, lekin onboarding uchun yetarli:**

| Qism | Tushunarlik | Sabab |
|---|---|---|
| `AndroidManifest.xml`, `strings.xml`, `res/raw/*.riv` | **100%** | Resurslar obfuskatsiyalanmaydi |
| Bridge protokoli (`brilliantBridge`, 12 NUX hodisasi, enum'lar) | **~95%** | `kotlinx.serialization` serializer'lari va `rg7`/`m17` orqali aniq tiklandi; 3 ta tashqi kutubxona konstantasi (`JCx`, `vAXC`, `VwdzdqeMTSZGP`) qiymati infer qilindi |
| GraphQL operatsiyalari (52 ta) | **100%** | So'rov matnlari `defpackage/*.java` ichida ochiq saqlangan |
| URL / route shabloni | **100%** | `wj7.f()` → `https://brilliant.org/welcome/?cta_persona=learner&auto_nux=true` |
| Ekran UI kodi (Compose/WebView kontenti) | **0% (APK da yo'q)** | Onboarding **serverdan WebView** orqali keladi; ekranlar faqat ADB UI dumplarida (`brilliant-adb/*.xml/*.txt/*.png`) mavjud |
| Biznes logika klass nomlari | **~20%** | R8 obfuskatsiya: `defpackage/a98.java`, `e36.java` va h.k. |

**Xulosa:** JADX ilovaning *qobig'i, protokoli, API va resurslarini* to'liq ochib beradi; *ekran matnlari/tartibi* esa ADB dump + jonli WebView orqali olinadi. Ikkalasi birlashganda onboarding 1:1 tiklanadi.

---

## 2. Android ekran ↔ KIVVI step xaritasi

ADB manba: `C:\Users\PC\AppData\Local\Temp\opencode\brilliant-adb\*.txt`
JADX manba: `strings.xml`, `mi5.java`, `wj7.java`, `k07.java`, `rg7.java`
KIVVI manba: `src/features/onboarding/types.ts`, `Onboarding.tsx`

| # | Android (ADB / JADX) | KIVVI step | Holat |
|---|---|---|---|
| 0 | Native landing: *"Your personal tutor for math and coding"*, *"I'm a learner"*, *"I'm a parent or teacher"*, *"Existing user? Sign in"* (`mi5.java`) | `hero` (`O‘quvchiman` / `Ota-ona yoki ustozman` / `Kirish`) | ✅ |
| 1 | `s01b`: *"Hi, I'm Koji! I'll be your personal tutor."* | `welcome` (`Salom, men Koji!`) | ✅ |
| 2 | `s02`: *"What do you want to learn first?"* (Math / CS) | `subject` (`BrilliantSubjectFan`) | ✅ |
| 3 | `s03`: *"What motivates you to learn?"* (4 variant) | `motivation` | ✅ |
| 4 | `branch_school_subgoal`: *"What would help most right now?"* | `sub_goal` (`school` da) | ✅ |
| 5 | `s04_sharp`: *"I'll map what you know ... custom learning plan"* | `interstitial_plan` | ✅ (tarjima) |
| 6 | `s05`: *"I'll guide you through interactive lessons at your perfect pace."* | `interstitial_tiles` | ✅ (tarjima) |
| 7 | `s06`: *"I can sketch on your screen, ask questions..."* | `interstitial_area` / `interstitial_tiles` | ✅ (tarjima) |
| 8 | `s07/s08`: *"Every lesson is grounded in real learning science..."* | `educators` (ustozlar + universitet logolari) | ✅ |
| 9 | `s09`: *"How do you want me to sound?"* (Melodic / Deep + Voice on) | `voice` (`role=switch`) | ✅ |
| 10 | `s10`: *"How old are you?"* + Terms and Privacy Policy | `age` (`input[type=number]` + Info) | ✅ |
| 11 | `s11`: *"What level of math are you currently at?"* (4 ta) | `level` (`MATH_LEVEL_CARDS`) | ✅ |
| 12 | `s12`: *"Anything else you'd like to share..."* + photo + voice + Skip | `goal` (matn + kamera + mikrofon + Skip) | ✅ |
| 13 | `s13`: *"Now, tell me if you can solve these next three problems."* | `diagnostic_intro` | ✅ |
| 14–16 | `s14_d1` / `s15_d2` / `s16_d3`: No / Maybe / Yes | `diagnostic_1..3` (`MathLadderDiagnosticCard`) | ✅ (7-rung adaptiv) |
| 17 | `s17_summary_yes3` / `summary_no_maybe_no`: 2 fazali xulosa | `diagnostic_summary` (`diagnosticSummaryPhase`) | ✅ |
| 18 | `complete`: *"I know where we should start."* / *"There's no limit..."* | `complete` (3 faza + KnowledgeGraphBloomStage) | ✅ |
| 19 | `cs_daily_goal` / `cs_daily_routine` | `daily_goal` / `daily_routine` | ✅ |
| 20 | `s18`: *"Reach your goal with reminders"* / Allow / No thanks | `notifications` | ✅ |
| 21 | `s19` / `b01_d1`: *"Create a free profile..."*, Google / Apple / Sign up | `signup` (Telegram + Keyinroq) | ⚠️ auth provayderi farq |
| — | `branch_parent_role`, `branch_child` (7 ekranlik ota-ona tarmog'i) | `parent_role`, `parent_trust`, `parent_tools`, `parent_ready` | ✅ |

---

## 3. JADX dan KIVVI ga ko'chirilganlar

1. **Bridge protokoli:** `src/features/onboarding/bridge/protocol.ts` (12 hodisa, `window.brilliantBridge`, URL)
2. **Native WebView + plugin:** `BrilliantOnboardWebViewActivity.java`, `BrilliantOnboardPlugin.java`, `MainActivity.java`, `AndroidManifest.xml`, `capacitor.config.ts`, `src/App.tsx`
3. **Native landing matnlari:** `src/features/onboarding/bridge/android-native-strings.ts`
4. **7 ta Rive animatsiya:** `res/raw/*.riv` → `public/brilliant/` (`koji_speech`, `lesson_loader`, `post_checkout`, `practice_tray`, `push_opt_in`, `rux_long`, `rux_short`)
5. **52 ta GraphQL operatsiya:** `C:\Users\PC\Desktop\Brilliant_APK_Tahlili\graphql_operations.txt`

## 4. Faollashtirish
- Standart: KIVVI ning o'zbekcha native onboardingi (yuqoridagi xarita bo'yicha Android bilan mos)
- JADX protokoli bilan: Android APK da `?onboardMode=webview` yoki `VITE_ONBOARD_WEBVIEW=1` → `brilliant.org/welcome/?cta_persona=learner&auto_nux=true` WebView + `brilliantBridge`
