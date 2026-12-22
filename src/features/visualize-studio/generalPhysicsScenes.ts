import * as THREE from 'three'
import {
  ACCENT_TOKENS,
  airVolume,
  baseMount,
  bladeRing,
  boxPlate,
  combustorRing,
  createStudioStage,
  cutawayCylinder,
  flowRibbon,
  gasVolume,
  gear,
  glassVessel,
  liquidVolume,
  pipe,
  pistonPlunger,
  shaft,
  spring,
  type AccentKey,
  type CameraPresetConfig,
  type StudioStage,
  type StudioTheme,
} from './engine-a'
import type { StudioBilingual } from './studioTypes'

export interface ThreeStudioCallout {
  target: string
  label: StudioBilingual
  place?: 'top' | 'bottom'
}

export interface ThreeStudioTryOut {
  prompt: StudioBilingual
  successText: StudioBilingual
  check: (sim: Record<string, number>, params: Record<string, number>) => boolean
}

export interface ThreeStudioStep {
  step: number
  tab: StudioBilingual
  title: StudioBilingual
  narration: StudioBilingual
  focus: string[] | null
  accents?: Record<string, AccentKey>
  reveal?: string[] | null
  camera: { preset: string; zoom?: number }
  sim?: Record<string, number>
  callouts: ThreeStudioCallout[]
  tryOut?: ThreeStudioTryOut | null
}

export interface ThreeStudioVariant {
  name: string
  label: StudioBilingual
  defaults: Record<string, number>
}

export interface ThreeStudioControl {
  id: string
  label: StudioBilingual
  min: number
  max: number
  step: number
  unit: string
}

export interface ThreeStudioTelemetry {
  id: string
  label: StudioBilingual
  format: (sim: Record<string, number>, params: Record<string, number>, variant: string) => string
}

export interface MountedThreeScene {
  stage: StudioStage
  update: (dt: number, sim: Record<string, number>, params: Record<string, number>) => void
  dispose: () => void
}

export interface GeneralPhysicsStudioSpec {
  sceneId: string
  shortTab: StudioBilingual
  badge: StudioBilingual
  title: StudioBilingual
  about: StudioBilingual
  hint: StudioBilingual
  variants: ThreeStudioVariant[]
  controls: ThreeStudioControl[]
  telemetry: ThreeStudioTelemetry[]
  steps: ThreeStudioStep[]
  simModel: (params: Record<string, number>, variant: string, t: number) => Record<string, number>
  mount: (canvas: HTMLCanvasElement, theme: StudioTheme) => MountedThreeScene
}

/* ========================================================================== */
/*  1. TERMODINAMIKA — 3D Cutaway Heat Engine & Carnot / Otto Cycle           */
/* ========================================================================== */

const THERMO_CAMERAS: Record<string, CameraPresetConfig> = {
  hero: { position: [5.6, 3.8, 7.6], target: [0, 0.35, 0], zoom: 1.02 },
  chamber: { position: [3.2, 2.9, 6.2], target: [0, 0.95, 0], zoom: 1.38 },
  piston: { position: [6.4, 2.0, 5.4], target: [0, 0.1, 0], zoom: 1.24 },
  crank: { position: [4.8, 1.4, 7.4], target: [0, -0.85, 0], zoom: 1.3 },
}

export const THERMO_STUDIO: GeneralPhysicsStudioSpec = {
  sceneId: 'thermo-heat-engine-3d',
  shortTab: { uz: 'Termodinamika', ru: 'Термодинамика' },
  badge: { uz: '3D CAD · TERMODINAMIKA', ru: '3D CAD · ТЕРМОДИНАМИКА' },
  title: { uz: 'Issiqlik dvigateli va Karno sikli', ru: 'Тепловой двигатель и цикл Карно' },
  about: {
    uz: '3D kesma silindr · Porshen, adiabatik siqish, yonish va FIK (η)',
    ru: '3D разрез цилиндра · Поршень, адиабатное сжатие, сгорание и КПД (η)',
  },
  hint: {
    uz: '3D aylantirish uchun suring · Kattalashtirish uchun chimchilang',
    ru: 'Потяните для 3D-вращения · Масштаб жестом/скроллом',
  },
  variants: [
    { name: 'otto', label: { uz: 'Otto (Benzin 10:1)', ru: 'Отто (Бензин 10:1)' }, defaults: { ratio: 10, gamma: 1.4 } },
    { name: 'diesel', label: { uz: 'Dizel (20:1)', ru: 'Дизель (20:1)' }, defaults: { ratio: 20, gamma: 1.4 } },
  ],
  controls: [
    { id: 'tempHot', label: { uz: 'Isitkich harorati T₁', ru: 'Температура нагревателя T₁' }, min: 500, max: 1400, step: 50, unit: ' K' },
    { id: 'rpm', label: { uz: 'Aylanish tezligi', ru: 'Частота цикла' }, min: 1, max: 6, step: 0.5, unit: ' Hz' },
  ],
  telemetry: [
    { id: 'etaCarnot', label: { uz: 'Karno FIK η', ru: 'КПД Карно η' }, format: (s) => `${s.etaCarnot.toFixed(1)}%` },
    { id: 'etaOtto', label: { uz: 'Otto FIK', ru: 'КПД Отто' }, format: (s) => `${s.etaOtto.toFixed(1)}%` },
    { id: 'pressure', label: { uz: 'Bosim P', ru: 'Давление P' }, format: (s) => `${s.pressure.toFixed(1)} atm` },
    { id: 'tempNow', label: { uz: 'Gaz T', ru: 'Газ T' }, format: (s) => `${Math.round(s.tempNow)} K` },
  ],
  simModel(params, _variant, t) {
    const tempHot = params.tempHot ?? 900
    const tempCold = 300
    const ratio = params.ratio ?? 10
    const gamma = params.gamma ?? 1.4
    const rpm = params.rpm ?? 2.0
    const phase = (t * rpm * 0.55) % 1 // 0..1 full 4-stroke cycle
    // 0..0.25 intake (down), 0.25..0.5 compression (up), 0.5..0.75 power (down), 0.75..1 exhaust (up)
    const strokePos = 0.5 - 0.5 * Math.cos(phase * Math.PI * 4) // 0 = TDC (top), 1 = BDC (bottom)
    const volFrac = 1 / ratio + (1 - 1 / ratio) * strokePos
    const isPower = phase >= 0.46 && phase < 0.76
    const isCompression = phase >= 0.25 && phase < 0.46
    const tempNow = isPower
      ? tempCold + (tempHot - tempCold) * (1 - (phase - 0.46) / 0.35)
      : isCompression
        ? tempCold * Math.pow(1 / volFrac, gamma - 1)
        : tempCold * 1.15
    const pressure = (tempNow / tempCold) / Math.max(0.08, volFrac)
    const etaCarnot = (1 - tempCold / tempHot) * 100
    const etaOtto = (1 - Math.pow(ratio, 1 - gamma)) * 100
    return {
      phase,
      strokePos,
      volFrac,
      tempHot,
      tempNow,
      pressure: Math.min(85, pressure),
      etaCarnot,
      etaOtto,
      isPower: isPower ? 1 : 0,
      isCompression: isCompression ? 1 : 0,
      crankAngle: phase * Math.PI * 4,
    }
  },
  steps: [
    {
      step: 0,
      tab: { uz: '1. Silindr', ru: '1. Цилиндр' },
      title: { uz: '3D kesma issiqlik silindri', ru: '3D разрез теплового цилиндра' },
      narration: {
        uz: 'Silindr ichida ideal gaz porshen harakati bilan siqiladi va kengayadi. Issiqlik energiyasi mexanik ishga (A = ∫P dV) aylanadi.',
        ru: 'Внутри цилиндра идеальный газ сжимается и расширяется, превращая теплоту в механическую работу A = ∫P dV.',
      },
      focus: null,
      camera: { preset: 'hero', zoom: 1.02 },
      callouts: [
        { target: 'cylinder', label: { uz: 'Kesma silindr devori', ru: 'Стенка цилиндра' }, place: 'top' },
        { target: 'piston', label: { uz: 'Harakatlanuvchi porshen', ru: 'Поршень' }, place: 'bottom' },
      ],
    },
    {
      step: 1,
      tab: { uz: '2. Adiabata', ru: '2. Адиабата' },
      title: { uz: 'Adiabatik siqish (Q = 0)', ru: 'Адиабатное сжатие (Q = 0)' },
      narration: {
        uz: 'Porshen yuqoriga ko‘tarilganda gaz hajmi r marta kichrayadi. Tashqi issiqlik almashinuvisiz bosim P va harorat T keskin ortadi (P·V^γ = const).',
        ru: 'При движении поршня вверх объём уменьшается в r раз. Без теплообмена давление P и температура T резко растут (P·V^γ = const).',
      },
      focus: ['gas', 'piston'],
      accents: { gas: 'gold', piston: 'orange' },
      camera: { preset: 'chamber', zoom: 1.35 },
      callouts: [
        { target: 'gas', label: { uz: 'P·V^γ = const (siqish)', ru: 'P·V^γ = const (сжатие)' }, place: 'top' },
      ],
    },
    {
      step: 2,
      tab: { uz: '3. Yonish', ru: '3. Сгорание' },
      title: { uz: 'Izoxorik qizish va ishchi yurish', ru: 'Изохорный нагрев и рабочий ход' },
      narration: {
        uz: 'Yuqori nuqtada yoqilg‘i alangalanib gaz haroratini T₁ gacha ko‘taradi. Yuqori bosimli gaz porshenni pastga itarib, foydali mexanik ish bajaradi.',
        ru: 'В верхней точке топливо воспламеняется до T₁. Горячий газ под высоким давлением толкает поршень вниз, совершая работу.',
      },
      focus: ['burner', 'gas'],
      accents: { burner: 'ember', gas: 'ember' },
      camera: { preset: 'chamber', zoom: 1.42 },
      callouts: [
        { target: 'burner', label: { uz: 'Alanga kamerasi T₁', ru: 'Камера сгорания T₁' }, place: 'top' },
      ],
    },
    {
      step: 3,
      tab: { uz: '4. Kolenval', ru: '4. Коленвал' },
      title: { uz: 'Ilgarilanma harakatdan aylanishga', ru: 'От поршня к вращению вала' },
      narration: {
        uz: 'Porshen shtoki aylanuvchi tishli maxovik va valni harakatga keltiradi. Pastdan Dizel (20:1) variantini bosib Otto FIK qanchalik oshishini solishtiring.',
        ru: 'Шток поршня вращает маховик и шестерню вала. Переключите пресет на Дизель (20:1) и сравните рост КПД Отто.',
      },
      focus: ['crank', 'piston'],
      accents: { crank: 'orange', piston: 'cobalt' },
      camera: { preset: 'crank', zoom: 1.25 },
      callouts: [
        { target: 'crank', label: { uz: 'Chiqish tishli vali', ru: 'Выходная шестерня' }, place: 'bottom' },
      ],
    },
    {
      step: 4,
      tab: { uz: '5. Sinov', ru: '5. Задача' },
      title: { uz: 'Endi siz sinang: Karno FIK ≥ 75%', ru: 'Попробуйте: КПД Карно ≥ 75%' },
      narration: {
        uz: 'Karno formulasiga ko‘ra η = (1 − T₂/T₁)·100% (T₂ = 300 K). «Sozlash» panelidan T₁ haroratini ko‘tarib, Karno FIKni kamida 75% ga yetkazing!',
        ru: 'По формуле Карно η = (1 − T₂/T₁)·100% (T₂ = 300 K). Поднимите T₁ в панели «Настроить», чтобы КПД Карно достиг минимум 75%!',
      },
      focus: ['burner', 'gas', 'cylinder'],
      accents: { burner: 'ember', gas: 'orange' },
      camera: { preset: 'hero', zoom: 1.05 },
      sim: { tempHot: 750 },
      callouts: [
        { target: 'burner', label: { uz: 'T₁ ≥ 1200 K kerak', ru: 'Нужно T₁ ≥ 1200 K' }, place: 'top' },
      ],
      tryOut: {
        prompt: {
          uz: 'Karno FIKini η ≥ 75% ga yetkazing (T₂ = 300 K)',
          ru: 'Доведите КПД Карно до η ≥ 75% (T₂ = 300 K)',
        },
        successText: {
          uz: 'Ajoyib! T₁ ≥ 1200 K da Karno FIK 75%+ ga yetdi.',
          ru: 'Отлично! При T₁ ≥ 1200 K КПД Карно достиг 75%+.',
        },
        check: (sim) => (sim.etaCarnot ?? 0) >= 75,
      },
    },
  ],
  mount(canvas, theme) {
    const stage = createStudioStage(canvas, {
      theme,
      frustumSize: 6.2,
      cameraPresets: THERMO_CAMERAS,
      initialCamera: 'hero',
      pixelRatioCap: 2,
    })

    // Shadow-catching studio floor
    stage.root.add(baseMount({ y: -1.9, radius: 5.5 }))

    // Cutaway vertical cylinder block
    const cyl = cutawayCylinder({
      length: 3.1,
      rOuter: 1.28,
      rInner: 1.04,
      openDeg: 135,
      axis: 'y',
      tone: 'clayLight',
    })
    cyl.position.y = 0.65
    stage.registerPart('cylinder', cyl, { anchor: [1.3, 1.35, 0] })

    // Top cylinder head plate
    const head = boxPlate({ w: 2.8, h: 0.32, d: 2.6, tone: 'clayMid' })
    head.position.set(0, 2.34, 0)
    stage.registerPart('cylinder_head', head)

    // Intake & Exhaust curved manifolds
    const intakePipe = pipe({
      points: [
        [-2.4, 2.55, -0.35],
        [-1.35, 2.55, -0.25],
        [-0.55, 2.32, -0.2],
      ],
      r: 0.19,
      tone: 'clayDark',
      flanges: true,
    })
    const exhaustPipe = pipe({
      points: [
        [0.55, 2.32, -0.2],
        [1.45, 2.55, -0.25],
        [2.5, 2.55, -0.35],
      ],
      r: 0.19,
      tone: 'graphite',
      flanges: true,
    })
    stage.registerPart('manifolds', new THREE.Group().add(intakePipe, exhaustPipe))

    // Volumetric internal gas column (dynamic height & color!)
    const gas = gasVolume({
      height: 1.4,
      radius: 1.0,
      y0: 0.65,
      openDeg: 135,
      color: 'cobalt',
      opacity: 0.45,
    })
    stage.registerPart('gas', gas.group, { anchor: [0, 1.4, 0.7] })

    // Combustor ignition ring at top of chamber
    const burner = combustorRing({
      rInner: 0.25,
      rOuter: 0.85,
      length: 0.35,
      cans: 6,
      tone: 'graphite',
      openDeg: 110,
    })
    burner.rotation.z = Math.PI / 2
    burner.position.set(0, 2.02, 0)
    stage.registerPart('burner', burner, { anchor: [0, 2.08, 0.55] })

    // Reciprocating Piston Plunger
    const piston = pistonPlunger({
      r: 0.99,
      headLength: 0.46,
      rodLength: 1.45,
      axis: 'y',
      tone: 'clayMid',
      rodTone: 'graphite',
    })
    piston.group.position.set(0, 0.35, 0)
    stage.registerPart('piston', piston.group, { anchor: [0, 0.25, 0.95] })

    // Crankshaft gear + axle at bottom
    const crankGroup = new THREE.Group()
    const crankGear = gear({ teeth: 18, module: 0.11, thickness: 0.32, boreR: 0.28, axis: 'z', tone: 'clayDark' })
    const crankShaft = shaft({ length: 2.4, r: 0.18, tone: 'graphite', collars: 2 })
    crankShaft.rotation.y = Math.PI / 2
    crankGroup.add(crankGear, crankShaft)
    crankGroup.position.set(0, -1.05, 0)
    stage.registerPart('crank', crankGroup, { anchor: [0.95, -1.05, 0.4] })

    return {
      stage,
      update(_dt, sim) {
        const stroke = sim.strokePos ?? 0.5 // 0 = top, 1 = bottom
        const pistonOffset = -stroke * 1.15
        piston.setStroke(pistonOffset)
        const gasTop = 2.02
        const gasBottom = 0.58 + pistonOffset
        const gasH = Math.max(0.28, gasTop - gasBottom)
        gas.group.position.y = gasBottom - 0.65
        gas.setHeight(gasH)
        if ((sim.isPower ?? 0) > 0.5) {
          gas.setColor('ember')
          burner.visible = true
        } else if ((sim.isCompression ?? 0) > 0.5) {
          gas.setColor('gold')
          burner.visible = false
        } else {
          gas.setColor('cobalt')
          burner.visible = false
        }
        crankGear.rotation.z = -(sim.crankAngle ?? 0)
      },
      dispose: () => stage.dispose(),
    }
  },
}

/* ========================================================================== */
/*  2. ELEKTR & ELEKTROMAGNETIZM — 3D Cutaway Electric Motor / Generator      */
/* ========================================================================== */

const ELECTRO_CAMERAS: Record<string, CameraPresetConfig> = {
  hero: { position: [-4.8, 3.6, 8.6], target: [0, 0, 0], zoom: 1.04 },
  stator: { position: [-2.4, 4.1, 7.6], target: [0, 0.1, 0], zoom: 1.24 },
  rotor: { position: [-5.8, 2.2, 6.2], target: [-0.2, 0, 0], zoom: 1.32 },
  flux: { position: [0.5, 2.6, 9.2], target: [0, 0, 0], zoom: 1.12 },
}

export const ELECTRO_STUDIO: GeneralPhysicsStudioSpec = {
  sceneId: 'electro-motor-3d',
  shortTab: { uz: 'Elektr', ru: 'Электричество' },
  badge: { uz: '3D CAD · ELEKTROMAGNETIZM', ru: '3D CAD · ЭЛЕКТРОМАГНЕТИЗМ' },
  title: { uz: 'Elektrodvigatel va Faradey induksiyasi', ru: 'Электродвигатель и индукция Фарадея' },
  about: {
    uz: '3D kesma stator va rotor · Magnit oqimi B, Lorens kuchi va EYuK (ε)',
    ru: '3D разрез статора и ротора · Магнитный поток B, сила Лоренца и ЭДС (ε)',
  },
  hint: {
    uz: '3D aylantirish uchun suring · Kattalashtirish uchun chimchilang',
    ru: 'Потяните для 3D-вращения · Масштаб жестом/скроллом',
  },
  variants: [
    { name: 'generator', label: { uz: 'Generator (EYuK)', ru: 'Генератор (ЭДС)' }, defaults: { modeFlag: 1 } },
    { name: 'motor', label: { uz: 'Dvigatel (Moment)', ru: 'Мотор (Момент)' }, defaults: { modeFlag: 0 } },
  ],
  controls: [
    { id: 'fieldB', label: { uz: 'Magnit induksiya B', ru: 'Магнитная индукция B' }, min: 0.2, max: 2.0, step: 0.1, unit: ' T' },
    { id: 'omega', label: { uz: 'Burchak tezlik ω', ru: 'Угловая скорость ω' }, min: 2, max: 20, step: 1, unit: ' rad/s' },
  ],
  telemetry: [
    { id: 'emf', label: { uz: 'EYuK ε', ru: 'ЭДС ε' }, format: (s) => `${s.emf.toFixed(1)} V` },
    { id: 'current', label: { uz: 'Tok I', ru: 'Ток I' }, format: (s) => `${s.current.toFixed(1)} A` },
    { id: 'power', label: { uz: 'Quvvat P', ru: 'Мощность P' }, format: (s) => `${s.power.toFixed(0)} W` },
    { id: 'flux', label: { uz: 'Oqim Φ', ru: 'Поток Φ' }, format: (s) => `${s.flux.toFixed(2)} Wb` },
  ],
  simModel(params, _variant, t) {
    const B = params.fieldB ?? 1.0
    const omega = params.omega ?? 10
    const N = 40 // turns
    const A = 0.05 // m^2
    const R = 4 // Ohm
    const flux = B * A
    const emf = N * B * A * omega // Peak induced EMF = N*B*A*w
    const current = emf / R
    const power = emf * current
    return {
      B,
      omega,
      flux,
      emf,
      current,
      power,
      angle: t * omega * 0.35,
    }
  },
  steps: [
    {
      step: 0,
      tab: { uz: '1. Stator', ru: '1. Статор' },
      title: { uz: 'Tashqi magnit stator korpusi', ru: 'Внешний магнитный корпус статора' },
      narration: {
        uz: 'Kesma stator ichida kuchli doimiy magnit qutblari (N → S) joylashgan. Ular rotor atrofida bir jinsli B magnit maydonini hosil qiladi.',
        ru: 'Внутри разрезного статора расположены магнитные полюсы (N → S), создающие однородное магнитное поле B вокруг ротора.',
      },
      focus: ['stator'],
      accents: { stator: 'cobalt' },
      camera: { preset: 'hero', zoom: 1.04 },
      callouts: [
        { target: 'stator', label: { uz: 'Stator magnit korpusi', ru: 'Корпус статора' }, place: 'top' },
        { target: 'rotor', label: { uz: 'Chulg‘amli rotor', ru: 'Ротор с обмоткой' }, place: 'bottom' },
      ],
    },
    {
      step: 1,
      tab: { uz: '2. Magnit B', ru: '2. Поле B' },
      title: { uz: 'Ko‘k magnit oqimi chiziqlari (Φ = B·S)', ru: 'Линии магнитного потока (Φ = B·S)' },
      narration: {
        uz: 'Ko‘k volumetrik oqim magnit maydon kuch chiziqlarini ko‘rsatadi. Rotor aylanganda chulg‘amni kesib o‘tuvchi magnit oqimi Φ davriy ravishda o‘zgaradi.',
        ru: 'Синий объёмный поток показывает линии поля B. При вращении ротора магнитный поток Φ через витки непрерывно меняется.',
      },
      focus: ['flux', 'stator'],
      accents: { flux: 'cobalt' },
      camera: { preset: 'flux', zoom: 1.15 },
      callouts: [
        { target: 'flux', label: { uz: 'Magnit oqimi B', ru: 'Магнитный поток B' }, place: 'top' },
      ],
    },
    {
      step: 2,
      tab: { uz: '3. Rotor & Tok', ru: '3. Ротор и ток' },
      title: { uz: 'Faradey qonuni: ε = N·B·A·ω', ru: 'Закон Фарадея: ε = N·B·A·ω' },
      narration: {
        uz: 'Magnit maydonda aylanayotgan mis chulg‘amlarda induksiya EYuK (ε) paydo bo‘ladi. To‘q sariq oqim chulg‘am va kollektordagi elektr tokini ko‘rsatadi.',
        ru: 'Во вращающихся витках ротора возникает ЭДС индукции ε. Оранжевые ленты показывают наведённый электрический ток I.',
      },
      focus: ['rotor', 'current_flow'],
      accents: { rotor: 'gold', current_flow: 'orange' },
      camera: { preset: 'rotor', zoom: 1.32 },
      callouts: [
        { target: 'rotor', label: { uz: 'Aylanuvchi yakor', ru: 'Вращающийся якорь' }, place: 'top' },
        { target: 'current_flow', label: { uz: 'Induksiya toki I', ru: 'Ток индукции I' }, place: 'bottom' },
      ],
    },
    {
      step: 3,
      tab: { uz: '4. Val & Quvvat', ru: '4. Вал и мощн.' },
      title: { uz: 'Mexanik va elektr quvvat bog‘liqligi', ru: 'Связь механической и эл. мощности' },
      narration: {
        uz: 'Aylanish chastotasi ω yoki magnit maydon B ikki marta oshsa, EYuK 2 marta, quvvat P = ε²/R esa 4 marta ortadi!',
        ru: 'Удвоение частоты ω или поля B удваивает ЭДС, а электрическая мощность P = ε²/R возрастает сразу в 4 раза!',
      },
      focus: ['shaft', 'gear_out'],
      accents: { shaft: 'orange', gear_out: 'teal' },
      camera: { preset: 'hero', zoom: 1.08 },
      callouts: [
        { target: 'gear_out', label: { uz: 'Chiqish tishli vali', ru: 'Выходная шестерня' }, place: 'top' },
      ],
    },
    {
      step: 4,
      tab: { uz: '5. Sinov', ru: '5. Задача' },
      title: { uz: 'Endi siz sinang: EYuK ≥ 40 V', ru: 'Попробуйте: ЭДС ≥ 40 В' },
      narration: {
        uz: '«Sozlash» panelidan magnit induksiya B va aylanish tezligi ω ni oshirib, generator chiqish kuchlanishini kamida 40 V ga yetkazing!',
        ru: 'Увеличьте индукцию B и скорость ω в панели «Настроить», чтобы получить ЭДС на выходе не менее 40 В!',
      },
      focus: ['rotor', 'flux', 'current_flow'],
      accents: { rotor: 'orange', flux: 'cobalt', current_flow: 'gold' },
      camera: { preset: 'hero', zoom: 1.04 },
      sim: { fieldB: 0.6, omega: 8 },
      callouts: [
        { target: 'rotor', label: { uz: 'Maqsad: ε ≥ 40 V', ru: 'Цель: ε ≥ 40 В' }, place: 'top' },
      ],
      tryOut: {
        prompt: {
          uz: 'Chiqish EYuKini ε ≥ 40 V ga yetkazing (ε = N·B·A·ω)',
          ru: 'Доведите ЭДС генератора до ε ≥ 40 В (ε = N·B·A·ω)',
        },
        successText: {
          uz: 'Zo‘r! Generator 40 V+ kuchlanish va yuqori quvvat ishlab chiqardi.',
          ru: 'Отлично! Генератор выдал 40 В+ и высокую мощность.',
        },
        check: (sim) => (sim.emf ?? 0) >= 40,
      },
    },
  ],
  mount(canvas, theme) {
    const stage = createStudioStage(canvas, {
      theme,
      frustumSize: 6.4,
      cameraPresets: ELECTRO_CAMERAS,
      initialCamera: 'hero',
      pixelRatioCap: 2,
    })

    stage.root.add(baseMount({ y: -1.85, radius: 5.5 }))

    // Cutaway outer stator casing
    const stator = cutawayCylinder({
      length: 3.4,
      rOuter: 1.58,
      rInner: 1.24,
      openDeg: 135,
      axis: 'x',
      tone: 'clayLight',
    })
    stage.registerPart('stator', stator, { anchor: [0, 1.58, 0] })

    // Coaxial rotor shaft
    const mainShaft = shaft({ length: 5.2, r: 0.22, tone: 'graphite', collars: 3 })
    stage.registerPart('shaft', mainShaft, { anchor: [-2.1, 0.25, 0] })

    // Spinning multi-slot rotor armature (2 stacked blade rings for dense CAD look)
    const rotorGroup = new THREE.Group()
    const arm1 = bladeRing({ rHub: 0.34, rTip: 1.06, blades: 14, chord: 0.78, thick: 0.08, twistDeg: 0, pitchDeg: 8, x: -0.5, tone: 'clayMid', hubTone: 'graphite' })
    const arm2 = bladeRing({ rHub: 0.34, rTip: 1.06, blades: 14, chord: 0.78, thick: 0.08, twistDeg: 0, pitchDeg: -8, x: 0.5, tone: 'clayMid', hubTone: 'graphite' })
    const comm = combustorRing({ rInner: 0.26, rOuter: 0.58, length: 0.42, cans: 8, x: -1.42, tone: 'graphite', openDeg: 0 })
    rotorGroup.add(arm1, arm2, comm)
    stage.registerPart('rotor', rotorGroup, { anchor: [0, 0.9, 0.65] })

    // Output pinion gear
    const outGear = gear({ teeth: 16, module: 0.1, thickness: 0.28, boreR: 0.22, axis: 'x', tone: 'clayDark' })
    outGear.position.set(2.2, 0, 0)
    stage.registerPart('gear_out', outGear, { anchor: [2.2, 0.95, 0] })

    // Volumetric cobalt magnetic field envelope
    const magVol = airVolume({
      x0: -1.8,
      length: 3.6,
      rInner: 0.55,
      rOuter: 1.18,
      color: 'cobalt',
      opacity: 0.32,
      speed: 1.2,
    })
    stage.registerPart('flux', magVol.group, { anchor: [0.3, 1.25, 0.9] })

    // Animated induced current flow ribbons along rotor
    const currentRibbon = flowRibbon({
      curves: [
        [
          [-2.0, 0.55, 0.45],
          [-0.6, 0.78, 0.55],
          [0.7, 0.78, 0.55],
          [1.8, 0.45, 0.35],
        ],
        [
          [-2.0, -0.55, 0.45],
          [-0.6, -0.78, 0.55],
          [0.7, -0.78, 0.55],
          [1.8, -0.45, 0.35],
        ],
      ],
      radius: 0.05,
      color: 'orange',
      speed: 1.6,
      particleCount: 18,
      opacity: 0.85,
    })
    stage.registerPart('current_flow', currentRibbon.group, { anchor: [-1.1, -0.85, 0.65] })

    return {
      stage,
      update(dt, sim) {
        const ang = sim.angle ?? 0
        rotorGroup.rotation.x = ang
        outGear.rotation.x = ang
        const speedNorm = Math.max(0.4, (sim.omega ?? 10) / 8)
        magVol.update(dt, {
          speedScale: speedNorm,
          opacityScale: Math.min(1.6, 0.6 + (sim.B ?? 1) * 0.5),
        })
        currentRibbon.update(dt, {
          speedScale: speedNorm * 1.4,
          colorHex: (sim.emf ?? 0) >= 40 ? ACCENT_TOKENS.gold : ACCENT_TOKENS.orange,
        })
      },
      dispose: () => stage.dispose(),
    }
  },
}

/* ========================================================================== */
/*  3. QATTIQ JISM & MEXANIKA — 3D Helical Spring, Hydraulic Damper & Gears   */
/* ========================================================================== */

const SOLID_CAMERAS: Record<string, CameraPresetConfig> = {
  hero: { position: [5.5, 3.6, 7.8], target: [0.2, 0.25, 0], zoom: 1.0 },
  spring: { position: [4.2, 3.2, 6.2], target: [-0.4, 0.8, 0], zoom: 1.32 },
  damper: { position: [4.8, 2.2, 6.4], target: [-0.4, -0.25, 0], zoom: 1.32 },
  gears: { position: [3.2, 2.6, 6.8], target: [1.5, 0.1, 0], zoom: 1.36 },
}

export const SOLID_DAMPER_STUDIO: GeneralPhysicsStudioSpec = {
  sceneId: 'solid-spring-damper-3d',
  shortTab: { uz: 'Qattiq jism', ru: 'Твёрдое тело' },
  badge: { uz: '3D CAD · QATTIQ JISM', ru: '3D CAD · ТВЁРДОЕ ТЕЛО' },
  title: { uz: 'Elastik prujina, demfer va tishli uzatma', ru: 'Упругая пружина, демпфер и редуктор' },
  about: {
    uz: '3D kesma gidro-demfer · Guk qonuni (F = −kx), sönuvchi tebranish va moment',
    ru: '3D разрез гидродемпфера · Закон Гука (F = −kx), затухание и передача момента',
  },
  hint: {
    uz: '3D aylantirish uchun suring · Kattalashtirish uchun chimchilang',
    ru: 'Потяните для 3D-вращения · Масштаб жестом/скроллом',
  },
  variants: [
    { name: 'undamped', label: { uz: 'Sönmas (b=0)', ru: 'Без затух. (b=0)' }, defaults: { damping: 0 } },
    { name: 'underdamped', label: { uz: 'Yumshoq (b=1.5)', ru: 'Мягкий (b=1.5)' }, defaults: { damping: 1.5 } },
    { name: 'heavy', label: { uz: 'Kuchli (b=5)', ru: 'Жёсткий (b=5)' }, defaults: { damping: 5.0 } },
  ],
  controls: [
    { id: 'stiffness', label: { uz: 'Bikrlik k', ru: 'Жёсткость k' }, min: 10, max: 160, step: 10, unit: ' N/m' },
    { id: 'mass', label: { uz: 'Massa m', ru: 'Масса m' }, min: 1, max: 10, step: 0.5, unit: ' kg' },
  ],
  telemetry: [
    { id: 'omega0', label: { uz: 'Chastota ω₀', ru: 'Частота ω₀' }, format: (s) => `${s.omega0.toFixed(2)} rad/s` },
    { id: 'period', label: { uz: 'Davr T', ru: 'Период T' }, format: (s) => `${s.period.toFixed(2)} s` },
    { id: 'disp', label: { uz: 'Siljish x(t)', ru: 'Смещение x(t)' }, format: (s) => `${s.disp.toFixed(2)} m` },
    { id: 'energy', label: { uz: 'Energiya E', ru: 'Энергия E' }, format: (s) => `${s.energy.toFixed(1)} J` },
  ],
  simModel(params, _variant, t) {
    const k = params.stiffness ?? 40
    const m = params.mass ?? 2
    const b = params.damping ?? 0
    const omega0 = Math.sqrt(k / m)
    const period = (2 * Math.PI) / omega0
    const zeta = b / (2 * Math.sqrt(k * m))
    const cycleT = t % 6.0
    const A = 0.55
    const env = Math.exp(-zeta * omega0 * cycleT * 0.45)
    const omegaD = omega0 * Math.sqrt(Math.max(0.08, 1 - Math.min(0.95, zeta * zeta)))
    const disp = A * env * Math.cos(omegaD * cycleT)
    const vel = -A * env * omegaD * Math.sin(omegaD * cycleT)
    const energy = 0.5 * k * disp * disp + 0.5 * m * vel * vel
    return { k, m, b, omega0, period, zeta, disp, vel, energy }
  },
  steps: [
    {
      step: 0,
      tab: { uz: '1. Prujina', ru: '1. Пружина' },
      title: { uz: 'Guk qonuni: F = −k·x', ru: 'Закон Гука: F = −k·x' },
      narration: {
        uz: 'Po‘lat vintsimon prujina cho‘zilganda yoki siqilganda uni muvozanat holatiga qaytaruvchi elastik kuch F = −k·x vujudga keladi.',
        ru: 'При сжатии или растяжении стальной пружины возникает возвращающая сила упругости F = −k·x.',
      },
      focus: ['spring', 'mass_block'],
      accents: { spring: 'orange', mass_block: 'cobalt' },
      camera: { preset: 'spring', zoom: 1.25 },
      callouts: [
        { target: 'spring', label: { uz: 'Vintsimon prujina (k)', ru: 'Винтовая пружина (k)' }, place: 'top' },
        { target: 'mass_block', label: { uz: 'Yuk massasi m', ru: 'Масса груза m' }, place: 'bottom' },
      ],
    },
    {
      step: 1,
      tab: { uz: '2. Demfer', ru: '2. Демпфер' },
      title: { uz: 'Shaffof gidravlik demfer va yopishqoqlik', ru: 'Гидродемпфер и вязкое затухание' },
      narration: {
        uz: 'Shisha silindr ichidagi suyuqlik porshen harakatiga qarshilik (F_q = −b·v) ko‘rsatib, tebranish energiyasini issiqlikka aylantiradi va sönishni ta’minlaydi.',
        ru: 'Жидкость в стеклянном цилиндре создаёт вязкое трение (F = −b·v), рассеивая энергию и гася колебания.',
      },
      focus: ['vessel', 'fluid', 'piston'],
      accents: { fluid: 'teal', piston: 'orange' },
      camera: { preset: 'damper', zoom: 1.32 },
      callouts: [
        { target: 'fluid', label: { uz: 'Yopishqoq suyuqlik (b)', ru: 'Вязкая жидкость (b)' }, place: 'bottom' },
      ],
    },
    {
      step: 2,
      tab: { uz: '3. Uzatma', ru: '3. Редуктор' },
      title: { uz: 'Tishli g‘ildiraklar va kuch momenti', ru: 'Шестерни и передача момента' },
      narration: {
        uz: 'Tebranish harakati tishli g‘ildiraklar (z₁ va z₂) juftligiga uzatiladi. Kichik va katta g‘ildirak tishlari nisbati burchak tezlik va momentni o‘zgartiradi.',
        ru: 'Колебательное движение передаётся на пару шестерён (z₁ и z₂), преобразуя угловую скорость и крутящий момент.',
      },
      focus: ['gears'],
      accents: { gears: 'gold' },
      camera: { preset: 'gears', zoom: 1.34 },
      callouts: [
        { target: 'gears', label: { uz: 'Tishli uzatma (z₁ : z₂)', ru: 'Зубчатая пара (z₁ : z₂)' }, place: 'top' },
      ],
    },
    {
      step: 3,
      tab: { uz: '4. Sinov', ru: '4. Задача' },
      title: { uz: 'Endi siz sinang: T ≈ 1.0 s (ω₀ ≈ 6.3)', ru: 'Попробуйте: T ≈ 1.0 с (ω₀ ≈ 6.3)' },
      narration: {
        uz: 'T = 2π√(m/k) formulasiga ko‘ra bikrlik k va massa m ni shunday sozlangki, tebranish davri T = 1.0 s (±0.15 s) chiqsin!',
        ru: 'По формуле T = 2π√(m/k) настройте жёсткость k и массу m так, чтобы период T составил 1.0 с (±0.15 с)!',
      },
      focus: ['spring', 'mass_block', 'gears'],
      accents: { spring: 'orange', mass_block: 'teal' },
      camera: { preset: 'hero', zoom: 1.02 },
      sim: { stiffness: 20, mass: 4 },
      callouts: [
        { target: 'spring', label: { uz: 'Maqsad: T = 1.0 s', ru: 'Цель: T = 1.0 с' }, place: 'top' },
      ],
      tryOut: {
        prompt: {
          uz: 'Tebranish davrini T = 1.0 s (±0.15 s) ga keltiring',
          ru: 'Добейтесь периода колебаний T = 1.0 с (±0.15 с)',
        },
        successText: {
          uz: 'Aniq! k / m ≈ 40 bo‘lganda tebranish davri aynan ~1.0 soniya chiqadi.',
          ru: 'Точно! При k / m ≈ 40 период колебаний равен ~1.0 с.',
        },
        check: (sim) => Math.abs((sim.period ?? 0) - 1.0) <= 0.15,
      },
    },
  ],
  mount(canvas, theme) {
    const stage = createStudioStage(canvas, {
      theme,
      frustumSize: 6.4,
      cameraPresets: SOLID_CAMERAS,
      initialCamera: 'hero',
      pixelRatioCap: 2,
    })

    stage.root.add(baseMount({ y: -1.85, radius: 5.5 }))

    // Machined base & top anchor plates
    const basePlate = boxPlate({ w: 4.8, h: 0.28, d: 2.4, tone: 'clayLight' })
    basePlate.position.set(0.5, -1.68, 0)
    const topBracket = boxPlate({ w: 1.8, h: 0.24, d: 1.8, tone: 'clayDark' })
    topBracket.position.set(-0.5, 2.25, 0)
    stage.registerPart('frame', new THREE.Group().add(basePlate, topBracket))

    // Cutaway glass hydraulic damper vessel + teal damping fluid
    const vessel = glassVessel({
      height: 2.1,
      rOuter: 0.92,
      rInner: 0.8,
      y0: -1.52,
      openDeg: 130,
    })
    vessel.position.x = -0.5
    stage.registerPart('vessel', vessel, { anchor: [-1.45, -0.45, 0] })

    const fluid = liquidVolume({
      height: 1.55,
      radius: 0.77,
      y0: -1.48,
      openDeg: 130,
      color: 'teal',
      opacity: 0.48,
    })
    fluid.position.x = -0.5
    stage.registerPart('fluid', fluid, { anchor: [-0.5, -0.85, 0.75] })

    // Oscillating damper piston
    const dampPiston = pistonPlunger({
      r: 0.72,
      headLength: 0.26,
      rodLength: 1.5,
      axis: 'y',
      tone: 'clayMid',
      rodTone: 'graphite',
    })
    dampPiston.group.position.set(-0.5, -0.3, 0)
    stage.registerPart('piston', dampPiston.group, { anchor: [-0.5, -0.3, 0.6] })

    // Real 3D Helical Steel Spring (anchored at topBracket, stretches to massBlock)
    const coil = spring({
      r: 0.56,
      length: 1.65,
      turns: 7,
      wireR: 0.065,
      axis: 'y',
      tone: 'graphite',
    })
    coil.position.set(-0.5, 1.35, 0)
    stage.registerPart('spring', coil, { anchor: [-0.5, 1.45, 0.65] })

    // Oscillating Mass Block
    const massBlock = boxPlate({ w: 1.25, h: 0.52, d: 1.25, tone: 'clayLight' })
    massBlock.position.set(-0.5, 0.55, 0)
    stage.registerPart('mass_block', massBlock, { anchor: [-0.5, 0.55, 0.75] })

    // Coupled Meshed Gear Pair (z1 = 16, z2 = 10)
    const gearsGroup = new THREE.Group()
    const g1 = gear({ teeth: 16, module: 0.11, thickness: 0.3, boreR: 0.22, axis: 'z', tone: 'clayMid' })
    const g2 = gear({ teeth: 10, module: 0.11, thickness: 0.3, boreR: 0.18, axis: 'z', tone: 'clayDark' })
    g1.position.set(1.25, 0.1, 0)
    g2.position.set(1.25 + (16 + 10) * 0.11 * 0.5, 0.1, 0)
    const axle1 = shaft({ length: 1.2, r: 0.12, tone: 'graphite', collars: 1 })
    axle1.rotation.y = Math.PI / 2
    axle1.position.set(1.25, 0.1, 0)
    gearsGroup.add(g1, g2, axle1)
    stage.registerPart('gears', gearsGroup, { anchor: [1.8, 0.95, 0.25] })

    return {
      stage,
      update(_dt, sim) {
        const yOff = (sim.disp ?? 0) * 0.95
        massBlock.position.y = 0.55 + yOff
        dampPiston.setStroke(yOff * 0.75)
        // Stretch/compress helical spring between y=2.15 (top) and massBlock top
        const springLen = Math.max(0.75, 1.55 - yOff)
        coil.scale.y = springLen / 1.65
        coil.position.y = 2.13 - springLen * 0.5
        // Couple gears to oscillation
        g1.rotation.z = yOff * 1.4
        g2.rotation.z = -yOff * 1.4 * (16 / 10)
      },
      dispose: () => stage.dispose(),
    }
  },
}

export const GENERAL_PHYSICS_STUDIOS: readonly GeneralPhysicsStudioSpec[] = [
  THERMO_STUDIO,
  ELECTRO_STUDIO,
  SOLID_DAMPER_STUDIO,
]
