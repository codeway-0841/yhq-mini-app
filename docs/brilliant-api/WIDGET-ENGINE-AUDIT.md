# Brilliant widget dvigateli — to'liq audit

Savol: *saytda jami nechta widget dvigateli bor, darsga qarab qaysi qismini yuklaydi?*

## Qisqa javob

**Interaktiv savol widgetlari uchun BITTA yagona dvigatel bor: `ElmConfigElmToolkit`.**

Manager kodidagi toolkit ro'yxat registri (`3p0aumbrjl_nt.js`, `_p` massivi) aynan **1 ta** elementdan iborat:

```js
_p = [{ tag: "ElmConfigElmToolkit", initInteractive(...) { return new _e(...) } }]
```

Yuklab olingan **38 ta bundle dagi 424 ta widget modulining hammasi (100%)** `toolkit: "ElmConfigElmToolkit"`. Demak «necha xil widget dvigateli» degan savolning aniq javobi: **1 ta**. Burchak, oltiburchak, so'z qutisi, tanlov, slayder kabi xilma-xillik alohida dvigatellar emas — **bitta Elm runtime ustida ishlaydigan har xil kompilyatsiya qilingan Elm modullari**.

## 2. Arxitektura: umumiy qism vs darsga qarab yuklanadigan qism

```text
┌─ UMUMIY YADRO (sahifa ochilganda 1 marta, brauzer keshida) ─────────────────┐
│ Turbopack runtime (2 ta bootstrap chunk)                                   │
│ Interactives Manager: 3p0aumbrjl_nt.js (2.15 MB, modul 732318)             │
│   setupInteractivesManager, _f.global, wA (dandy/drag),                    │
│   cssPositionTracker, WatchDomElements/GotDomElements,                     │
│   <custom-interactive>, <katex-element>, <math-field>,                     │
│   brilliant-code-editor                                                    │
│ Jami JS: 88 chunk, 7.35 MB                                                 │
│ CSS: 3 fayl (1.36 MB) + 55 ta woff2 shrift (CoFo Brilliant/Robert, KaTeX…) │
└────────────────────────────────────────────────────────────────────────────┘
                                  ↓
┌─ DARSGA QARAB (har bir dars uchun alohida) ────────────────────────────────┐
│ GET lesson HTML (sessiya bilan) → __NEXT_DATA__ → assetBundleUrl           │
│ GET imzolangan CloudFront JSON (cookie'siz):                               │
│   compiledJs (~0.65–0.75 MB, Elm runtime + 25–33 modul)                    │
│   interactivesManifest: { assetName → moduleName }                         │
│   universeCommit / packageUniverseHash / universeState                     │
│ Shu sahifadagi komponentlar uchun faqat kerakli modullar mount qilinadi    │
└────────────────────────────────────────────────────────────────────────────┘
```

**Muhim:** har bir dars bundle'i o'zining **Elm runtime nusxasini** o'z ichiga oladi (ikkita bundle orasida faqat `(function(` — 10 belgi umumiy prefix; minifikatsiya har bir kompilyatsiyada farq qiladi). Shuning uchun «bitta umumiy Elm runtime» yo'q — runtime har bir dars bundle'ida takrorlanadi, lekin **manager** yagona va umumiy.

## 3. Audit raqamlari (bizning yozuvlarimiz asosida)

| O'lchov | Qiymat |
| --- | --- |
| Toolkit turlari | **1** (`ElmConfigElmToolkit`) |
| Manager chunk'lari (umumiy yadro) | **88 JS** (7.35 MB), shundan `3p0aumbrjl_nt.js` 2.15 MB |
| CSS / shriftlar | 3 CSS (1.36 MB) + 55 woff2 |
| Yuklangan dars bundle'lari | **38** (3 + 35) |
| Noyob Elm widget modullari | **424** (88 + 336) |
| `compiledJs` jami hajmi | ~30.4 MB (har bir dars ~0.65–0.75 MB) |
| Dars komponent turlari | **7**: `LessonText` 510, `LessonInteractive` 210, `LessonProblem` 107, `LessonChoice` 98, `LessonImage` 48, `LessonConceptBox` 21, `LessonVideo` 1 |
| Widget modul rollari | `Lesson_Interactive` 210, `Problem_Solvable` 119, `Explanation_Interactive` 74, `Prompt_Interactive` 18, `Problem_Interactive` 3 |

## 4. Umumiy yadrodagi yordamchi dvigatellar (savol widgeti emas, lekin interaktiv sirt qismi)

88 ta chunk ichidagi kutubxona imzolari bo'yicha:

| Dvigatel / kutubxona | Chunk soni | Vazifasi |
| --- | --- | --- |
| KaTeX | 8 | Matematik formulalar (`0°`, `360°`) |
| `custom-interactive` Web Component | 5 | Shadow DOM ichida Elm widget'ini mount/unmount qilish |
| Stripe | 4 | To'lov (dars widgeti emas) |
| Rive | 2 | Animatsiyalar (Koji, loader, endstate) |
| Turbopack runtime | 2 | Modul yuklash/mount qilish |
| Interactives manager | 2 | Asosiy widget manager (`setupInteractivesManager`) |
| CodeMirror | 1 | Kod muharriri widgetlari uchun |
| MathLive | 1 | `<math-field>` matematik kiritish |
| Dexie / IndexedDB | 1 | Lokal kesh |
| Dandy drag + SceneGraph | 1 + 1 | Sudrash/aylantirish, DOM locator o'lchash |

## 5. Yuklash tartibi (1 dars uchun)

1. `GET /courses/.../lesson/` → `__NEXT_DATA__` + `lesson.assetBundleUrl`
2. Brauzer global yadroni bir marta yuklaydi (keyingi darslarda keshdan)
3. `compiledJs` eval qilinadi → `window.Elm.<ModuleName>`
4. `exp.appendInteractives(manifest)` → manager manifest'ni oladi
5. Sahifadagi har bir `LessonInteractive` / `LessonProblem` uchun `<custom-interactive authored-name="...">` yaratiladi → Shadow DOM ichida `mod.init({flags, node})`
6. Manager ↔ Elm portlari: `CheckCorrectness`, `CanCheckCorrectnessChanged`, `MarkCorrect`/`MarkIncorrect`, `GotDomElements`, `ContainerBoundsChanged`, `DocumentPointerEvent`

## 6. Xulosa

- **«Darsga qarab kerakligini quyadi»** degan taxminingiz to'g'ri: **modullar** darsga qarab tanlanadi, lekin **dvigatel yadrosi (manager + toolkit) yagona va umumiy**.
- Saytda alohida «choice engine», «slider engine», «hexagon engine» deganlar yo'q — hammasi `ElmConfigElmToolkit` + har darsga kompilyatsiya qilingan Elm modullari.
- Bizning KIVVI integratsiyamiz (`src/features/courses/brilliantManager.ts`) aynan shu **1 ta umumiy yadroni** ishlatadi, shuning uchun qolgan darslar/widgetlarni ulash uchun yangi dvigatel yozish shart emas — faqat yangi darsning `assetBundleUrl` JSON'ini yuklab, `mountBrilliantWidgets(...)` ga berish kifoya.
