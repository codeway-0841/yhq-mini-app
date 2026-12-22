import {
  buildProjectileCurve,
  computeProjectileMetrics,
  sampleProjectile,
  sampleUniformAccel,
} from '../darslik-rustili'
import type { OrthoCadRenderer, Vec3 } from './orthoCadEngine'
import type { StudioLessonConfig } from './studioTypes'

/* -------------------------------------------------------------------------- */
/*  Lesson 1: 3D Ballistic Trajectory CAD Studio                              */
/* -------------------------------------------------------------------------- */

export const PROJECTILE_STUDIO: StudioLessonConfig = {
  sceneId: 'projectile-cad-studio',
  badge: { uz: '3D CAD · KINEMATIKA', ru: '3D CAD · КИНЕМАТИКА' },
  title: { uz: 'Burchak ostida otilgan jism', ru: 'Бросок под углом к горизонту' },
  about: {
    uz: '3D Mat-Clay ballistika studiyasi · Traektoriya va kuch vektorlari',
    ru: '3D Mat-Clay студия баллистики · Траектория и векторы сил',
  },
  hint: {
    uz: 'Aylantirish uchun suring · Kattalashtirish uchun chimchilang',
    ru: 'Потяните для вращения · Масштаб скроллом/жестом',
  },
  themeDefault: 'light',
  variants: [
    { name: 'earth', label: { uz: 'Yer (g=10)', ru: 'Земля (g=10)' }, defaults: { g: 10 } },
    { name: 'mars', label: { uz: 'Mars (g=3.7)', ru: 'Марс (g=3.7)' }, defaults: { g: 3.7 } },
    { name: 'moon', label: { uz: 'Oy (g=1.6)', ru: 'Луна (g=1.6)' }, defaults: { g: 1.6 } },
  ],
  controls: [
    { id: 'v0', label: { uz: 'Boshlang‘ich tezlik v₀', ru: 'Начальная скорость v₀' }, min: 10, max: 30, step: 1, unit: ' m/s' },
    { id: 'angleDeg', label: { uz: 'Uchish burchagi α', ru: 'Угол броска α' }, min: 15, max: 75, step: 5, unit: '°' },
  ],
  telemetry: [
    { id: 'range', label: { uz: 'Uzoqlik R', ru: 'Дальность R' }, format: (s) => `${s.range.toFixed(1)} m` },
    { id: 'maxHeight', label: { uz: 'Balandlik H', ru: 'Высота H' }, format: (s) => `${s.maxHeight.toFixed(1)} m` },
    { id: 'flightTime', label: { uz: 'Vaqt T', ru: 'Время T' }, format: (s) => `${s.flightTime.toFixed(2)} s` },
    { id: 'speed', label: { uz: 'Tezlik v(t)', ru: 'Скорость v(t)' }, format: (s) => `${s.speed.toFixed(1)} m/s` },
  ],
  simModel(params, _variant, t) {
    const v0 = params.v0 ?? 20
    const angleDeg = params.angleDeg ?? 45
    const g = params.g ?? 10
    const m = computeProjectileMetrics({ v0, angleDeg, g })
    const cycle = m.flightTime > 0 ? t % (m.flightTime + 0.6) : 0
    const sample = sampleProjectile({ v0, angleDeg, g }, Math.min(m.flightTime, cycle))
    return {
      v0,
      angleDeg,
      g,
      range: m.range,
      maxHeight: m.maxHeight,
      flightTime: m.flightTime,
      x: sample.x,
      y: sample.y,
      vx: sample.vx,
      vy: sample.vy,
      speed: sample.speed,
    }
  },
  steps: [
    {
      step: 0,
      tab: { uz: '1. Qurilma', ru: '1. Пушка' },
      title: { uz: 'Uchirish mexanizmi va impuls', ru: 'Пусковой механизм и импульс' },
      narration: {
        uz: 'Jism gorizontga α burchak ostida v₀ boshlang‘ich tezlik bilan otiladi. Qurilma burchagi va tezligi butun parvoz traektoriyasini oldindan belgilaydi.',
        ru: 'Тело вылетает под углом α к горизонту со скоростью v₀. Угол ствола и начальный импульс полностью задают траекторию.',
      },
      focus: ['launcher', 'projectile'],
      accents: { launcher: 'orange', projectile: 'cobalt' },
      camera: { yaw: -0.45, pitch: 0.34, zoom: 1.05, panX: 0, panY: -0.4 },
      sim: { v0: 20, angleDeg: 45 },
      callouts: [
        { target: 'launcher', label: { uz: 'Uchirish burchagi α', ru: 'Угол запуска α' }, place: 'top' },
        { target: 'projectile', label: { uz: 'Boshlang‘ich impuls v₀', ru: 'Импульс v₀' }, place: 'top' },
      ],
    },
    {
      step: 1,
      tab: { uz: '2. Vektorlar', ru: '2. Векторы' },
      title: { uz: 'Tezlikning 2 tashkil etuvchisi', ru: 'Две составляющие скорости' },
      narration: {
        uz: 'Gorizontal tezlik vₓ = v₀·cos(α) parvoz davomida o‘zgarmaydi. Vertikal tezlik vᵧ esa gravitatsiya ta’sirida sekinlashib, keyin pastga tezlashadi.',
        ru: 'Горизонтальная скорость vₓ = v₀·cos(α) постоянна. Вертикальная vᵧ уменьшается при подъёме и растёт при падении.',
      },
      focus: ['vel_vec', 'projectile'],
      accents: { vel_vec: 'orange', projectile: 'cobalt' },
      camera: { yaw: -0.25, pitch: 0.22, zoom: 1.12, panX: 0, panY: -0.3 },
      callouts: [
        { target: 'vel_vec', label: { uz: 'Tezlik vektori v(t)', ru: 'Вектор скорости v(t)' }, place: 'top' },
      ],
    },
    {
      step: 2,
      tab: { uz: '3. Gravitatsiya', ru: '3. Гравитация' },
      title: { uz: 'Pastga tortuvchi g maydoni', ru: 'Поле тяжести g' },
      narration: {
        uz: 'Hamma nuqtada pastga yo‘nalgan g tezlanish jismni yerga egadi. Pastdagi sayyora tugmalaridan Oy yoki Marsni tanlab, traektoriya qanchalik kengayishini ko‘ring!',
        ru: 'Ускорение g постоянно искривляет путь вниз. Переключите пресет на Луну или Марс внизу и посмотрите, как растёт дальность!',
      },
      focus: ['grav_vec', 'trajectory'],
      accents: { grav_vec: 'ember', trajectory: 'cobalt' },
      camera: { yaw: -0.62, pitch: 0.38, zoom: 0.96, panX: 0, panY: -0.35 },
      callouts: [
        { target: 'grav_vec', label: { uz: 'Gravitatsiya g ↓', ru: 'Гравитация g ↓' }, place: 'bottom' },
        { target: 'trajectory', label: { uz: 'Parabola oqimi', ru: 'Парабола полёта' }, place: 'top' },
      ],
    },
    {
      step: 3,
      tab: { uz: '4. Cho‘qqi', ru: '4. Вершина' },
      title: { uz: 'Eng yuqori nuqta: vᵧ = 0', ru: 'Высшая точка: vᵧ = 0' },
      narration: {
        uz: 'Parabola cho‘qqisida vertikal tezlik nolga tenglashadi (vᵧ = 0), faqat gorizontal vₓ qoladi. 45° burchakda sin(2α) = 1 bo‘lib, uzoqlik maksimalga yetadi.',
        ru: 'В вершине вертикальная скорость равна нулю (vᵧ = 0), остаётся только vₓ. При 45° sin(2α) = 1 и дальность максимальна.',
      },
      focus: ['apex', 'trajectory'],
      accents: { apex: 'gold', trajectory: 'cobalt' },
      camera: { yaw: -0.18, pitch: 0.16, zoom: 1.1, panX: 0, panY: -0.4 },
      callouts: [
        { target: 'apex', label: { uz: 'Cho‘qqi H_max (vᵧ = 0)', ru: 'Вершина H_max (vᵧ = 0)' }, place: 'top' },
      ],
    },
    {
      step: 4,
      tab: { uz: '5. Sinov', ru: '5. Задача' },
      title: { uz: 'Endi siz sinang: 40 m nishon', ru: 'Попробуйте сами: цель 40 м' },
      narration: {
        uz: '«Sozlash» (Tune) panelini ochib tezlik v₀ va burchak α ni shunday sozlangki, jism aynan 40 metrli yashil nishonga tushsin!',
        ru: 'Откройте панель «Настроить» и подберите v₀ и угол α так, чтобы снаряд попал точно в зелёную цель на 40 м!',
      },
      focus: ['target', 'trajectory', 'projectile'],
      accents: { target: 'teal', trajectory: 'cobalt', projectile: 'orange' },
      camera: { yaw: -0.35, pitch: 0.28, zoom: 1.0, panX: 0, panY: -0.35 },
      sim: { v0: 20, angleDeg: 25 },
      callouts: [
        { target: 'target', label: { uz: 'Nishon: 40 m', ru: 'Цель: 40 м' }, place: 'top' },
      ],
      tryOut: {
        prompt: {
          uz: 'Uchish uzoqligini R = 40 m (±1.5 m) ga keltiring',
          ru: 'Доведите дальность полёта R до 40 м (±1.5 м)',
        },
        successText: {
          uz: 'Ajoyib! Nishonga aniq tegdi (R ≈ 40 m).',
          ru: 'Отлично! Точное попадание в цель (R ≈ 40 м).',
        },
        check: (sim) => Math.abs((sim.range ?? 0) - 40) <= 1.5,
      },
    },
  ],
}

export function renderProjectileCad(
  cad: OrthoCadRenderer,
  ctx: CanvasRenderingContext2D,
  sim: Record<string, number>,
) {
  const maxMetersX = Math.max(50, (sim.range ?? 40) * 1.15)
  const scaleX = 8.4 / maxMetersX
  const scaleY = 4.2 / Math.max(20, (sim.maxHeight ?? 10) * 1.35)
  const ox = -4.2

  // 1. Matte-Clay Architectural Base Slab & Range Rail
  cad.addBox('base_slab', { x: 0, y: -0.22, z: 0 }, { x: 9.4, y: 0.36, z: 2.8 }, 'clayLight')
  cad.addBox('range_rail', { x: 0, y: 0.02, z: 0 }, { x: 8.8, y: 0.12, z: 0.55 }, 'clayMid')

  // 2. Articulated 3D CAD Launcher Pedestal & Barrel
  const rad = ((sim.angleDeg ?? 45) * Math.PI) / 180
  cad.addBox('launcher', { x: ox, y: 0.36, z: 0 }, { x: 0.85, y: 0.6, z: 0.9 }, 'clayDark')
  cad.addBox(
    'launcher',
    { x: ox + Math.cos(rad) * 0.65, y: 0.45 + Math.sin(rad) * 0.65, z: 0 },
    { x: 1.35, y: 0.28, z: 0.32 },
    'graphite',
    rad,
  )

  // 3. 3D Target Pedestal at 40m
  const targetX = ox + 40 * scaleX
  cad.addBox('target', { x: targetX, y: 0.14, z: 0 }, { x: 0.72, y: 0.24, z: 0.72 }, 'teal')
  cad.addBox('target', { x: targetX, y: 0.75, z: 0 }, { x: 0.08, y: 1.0, z: 0.08 }, 'graphite')
  cad.addBox('target', { x: targetX + 0.26, y: 1.12, z: 0 }, { x: 0.48, y: 0.28, z: 0.06 }, 'teal')

  // Flush all Z-sorted matte-clay solids
  cad.flush(ctx)

  // 4. Volumetric Parabola Ribbon
  const curve = buildProjectileCurve(
    { v0: sim.v0 ?? 20, angleDeg: sim.angleDeg ?? 45, g: sim.g ?? 10 },
    44,
  )
  const pts3d: Vec3[] = curve.map((p) => ({
    x: ox + p.x * scaleX,
    y: 0.4 + p.y * scaleY,
    z: 0,
  }))
  cad.drawPolyline(ctx, 'trajectory', pts3d, 'cobalt', 2.4, true, true)

  // 5. Apex Marker
  const apexPos: Vec3 = {
    x: ox + ((sim.range ?? 40) / 2) * scaleX,
    y: 0.4 + (sim.maxHeight ?? 10) * scaleY,
    z: 0,
  }
  cad.drawSphere(ctx, 'apex', apexPos, 0.15, 'gold')

  // 6. Animated Ceramic Projectile Sphere + Force/Velocity Vectors
  const projPos: Vec3 = {
    x: ox + (sim.x ?? 0) * scaleX,
    y: 0.4 + (sim.y ?? 0) * scaleY,
    z: 0,
  }
  cad.drawSphere(ctx, 'projectile', projPos, 0.26, 'cobalt')

  // Velocity vector (orange)
  const vTip: Vec3 = {
    x: projPos.x + (sim.vx ?? 10) * 0.065,
    y: projPos.y + (sim.vy ?? 0) * 0.065,
    z: 0,
  }
  cad.drawArrow(ctx, 'vel_vec', projPos, vTip, 'orange')

  // Gravity vector (ember)
  const gTip: Vec3 = {
    x: projPos.x,
    y: projPos.y - Math.max(0.55, (sim.g ?? 10) * 0.11),
    z: 0,
  }
  cad.drawArrow(ctx, 'grav_vec', projPos, gTip, 'ember')

  // Register 3D callout anchor positions
  cad.registerAnchor('launcher', { x: ox, y: 1.05, z: 0 })
  cad.registerAnchor('projectile', { x: projPos.x, y: projPos.y + 0.35, z: 0 })
  cad.registerAnchor('vel_vec', { x: vTip.x, y: vTip.y + 0.2, z: 0 })
  cad.registerAnchor('grav_vec', { x: gTip.x, y: gTip.y - 0.15, z: 0 })
  cad.registerAnchor('apex', { x: apexPos.x, y: apexPos.y + 0.25, z: 0 })
  cad.registerAnchor('trajectory', { x: apexPos.x, y: apexPos.y + 0.15, z: 0 })
  cad.registerAnchor('target', { x: targetX, y: 1.4, z: 0 })
}

/* -------------------------------------------------------------------------- */
/*  Lesson 2: 3D Accelerated Thruster Sled CAD Studio                         */
/* -------------------------------------------------------------------------- */

export const SLED_ACCEL_STUDIO: StudioLessonConfig = {
  sceneId: 'sled-accel-cad-studio',
  badge: { uz: '3D CAD · MEXANIKA', ru: '3D CAD · МЕХАНИКА' },
  title: { uz: 'Tekis tezlanuvchan harakat', ru: 'Равноускоренное движение' },
  about: {
    uz: '3D Mat-Clay reaktiv karetka · Tezlanish va x(t) parabolasi',
    ru: '3D Mat-Clay реактивная каретка · Ускорение и парабола x(t)',
  },
  hint: {
    uz: 'Aylantirish uchun suring · Kattalashtirish uchun chimchilang',
    ru: 'Потяните для вращения · Масштаб скроллом/жестом',
  },
  themeDefault: 'light',
  variants: [
    { name: 'cruise', label: { uz: 'Tekis (a=0)', ru: 'Равн. (a=0)' }, defaults: { a: 0 } },
    { name: 'sport', label: { uz: 'Sport (a=4)', ru: 'Спорт (a=4)' }, defaults: { a: 4 } },
    { name: 'rocket', label: { uz: 'Raketa (a=7)', ru: 'Ракета (a=7)' }, defaults: { a: 7 } },
  ],
  controls: [
    { id: 'v0', label: { uz: 'Boshlang‘ich tezlik v₀', ru: 'Начальная скорость v₀' }, min: 0, max: 10, step: 1, unit: ' m/s' },
    { id: 'a', label: { uz: 'Tezlanish a', ru: 'Ускорение a' }, min: 0, max: 8, step: 1, unit: ' m/s²' },
  ],
  telemetry: [
    { id: 't', label: { uz: 'Vaqt t', ru: 'Время t' }, format: (s) => `${s.t.toFixed(1)} s` },
    { id: 'v', label: { uz: 'Tezlik v(t)', ru: 'Скорость v(t)' }, format: (s) => `${s.v.toFixed(1)} m/s` },
    { id: 'xEnd', label: { uz: 'Yo‘l (4 s)', ru: 'Путь (4 с)' }, format: (s) => `${s.xEnd.toFixed(1)} m` },
    { id: 'a', label: { uz: 'Tezlanish a', ru: 'Ускорение a' }, format: (s) => `${s.a.toFixed(0)} m/s²` },
  ],
  simModel(params, _variant, t) {
    const v0 = params.v0 ?? 2
    const a = params.a ?? 4
    const duration = 4
    const cycle = t % (duration + 0.8)
    const sample = sampleUniformAccel({ v0, a, duration }, Math.min(duration, cycle))
    const end = sampleUniformAccel({ v0, a, duration }, duration)
    return {
      v0,
      a,
      t: sample.t,
      x: sample.x,
      v: sample.v,
      xEnd: end.x,
      vEnd: end.v,
    }
  },
  steps: [
    {
      step: 0,
      tab: { uz: '1. Karetka', ru: '1. Каретка' },
      title: { uz: 'Relsli 3D reaktiv karetka', ru: '3D реактивная каретка на рельсах' },
      narration: {
        uz: 'Karetka silliq alyuminiy rels bo‘ylab harakatlanadi. Dvigatel ishga tushganda har soniyada tezlik bir tekis a m/s² ga ortadi.',
        ru: 'Каретка скользит по гладкой направляющей. Когда включён двигатель, скорость равномерно растёт на a м/с² каждую секунду.',
      },
      focus: ['sled', 'rail'],
      accents: { sled: 'cobalt' },
      camera: { yaw: -0.52, pitch: 0.36, zoom: 1.05, panX: 0, panY: -0.25 },
      sim: { v0: 2 },
      callouts: [
        { target: 'sled', label: { uz: 'Reaktiv karetka', ru: 'Реактивная каретка' }, place: 'top' },
      ],
    },
    {
      step: 1,
      tab: { uz: '2. Tezlanish', ru: '2. Ускорение' },
      title: { uz: 'Reaktiv oqim va tezlik vektori', ru: 'Реактивная струя и вектор v(t)' },
      narration: {
        uz: 'Tezlanish (a > 0) bor ekan, orqa soplodan issiq reaktiv oqim chiqadi va oldindagi to‘q sariq tezlik vektori uzluksiz uzayib boradi.',
        ru: 'Пока ускорение a > 0, из сопла бьёт струя тяги, а оранжевый вектор скорости v(t) непрерывно удлиняется.',
      },
      focus: ['plume', 'vel_vec'],
      accents: { plume: 'ember', vel_vec: 'orange' },
      camera: { yaw: -0.32, pitch: 0.24, zoom: 1.15, panX: 0, panY: -0.2 },
      callouts: [
        { target: 'plume', label: { uz: 'Tezlanish a', ru: 'Ускорение a' }, place: 'bottom' },
        { target: 'vel_vec', label: { uz: 'O‘suvchi tezlik v(t)', ru: 'Растущая скорость v(t)' }, place: 'top' },
      ],
    },
    {
      step: 2,
      tab: { uz: '3. Parabola', ru: '3. Парабола' },
      title: { uz: 'Yo‘lning kvadratik o‘sishi x(t)', ru: 'Квадратичный рост пути x(t)' },
      narration: {
        uz: 'Rels ustidagi ko‘k egri chiziq x = v₀t + ½at² qonunini ko‘rsatadi: a = 0 bo‘lsa to‘g‘ri chiziq, a > 0 bo‘lsa yuqoriga bukilgan parabola!',
        ru: 'Синяя кривая над рельсом показывает x = v₀t + ½at²: при a = 0 это прямая, а при a > 0 — парабола вверх!',
      },
      focus: ['xt_curve', 'sled'],
      accents: { xt_curve: 'cobalt', sled: 'gold' },
      camera: { yaw: -0.2, pitch: 0.18, zoom: 1.02, panX: 0, panY: -0.4 },
      callouts: [
        { target: 'xt_curve', label: { uz: 'x = v₀t + ½at²', ru: 'x = v₀t + ½at²' }, place: 'top' },
      ],
    },
    {
      step: 3,
      tab: { uz: '4. Sinov', ru: '4. Задача' },
      title: { uz: 'Endi siz sinang: 4 s da 40 m', ru: 'Попробуйте сами: 40 м за 4 с' },
      narration: {
        uz: '«Sozlash» panelidan v₀ va tezlanish a ni shunday tanlangki, karetka 4 soniyada aynan 40 metrli yashil darvozaga yetib borsin!',
        ru: 'Подберите v₀ и ускорение a в панели «Настроить», чтобы за 4 секунды каретка прошла ровно 40 м до зелёных ворот!',
      },
      focus: ['gate', 'sled', 'vel_vec'],
      accents: { gate: 'teal', sled: 'cobalt', vel_vec: 'orange' },
      camera: { yaw: -0.4, pitch: 0.3, zoom: 1.0, panX: 0, panY: -0.25 },
      sim: { v0: 2 },
      callouts: [
        { target: 'gate', label: { uz: '40 m marrasi', ru: 'Финиш 40 м' }, place: 'top' },
      ],
      tryOut: {
        prompt: {
          uz: '4 soniyadagi yo‘lni x(4s) = 40 m (±1 m) qiling',
          ru: 'Добейтесь пути за 4 с: x(4с) = 40 м (±1 м)',
        },
        successText: {
          uz: 'Barakalla! Karetka 4 s da aynan 40 m marraga yetdi.',
          ru: 'Отлично! Каретка достигла отметки 40 м ровно за 4 с.',
        },
        check: (sim) => Math.abs((sim.xEnd ?? 0) - 40) <= 1,
      },
    },
  ],
}

export function renderSledAccelCad(
  cad: OrthoCadRenderer,
  ctx: CanvasRenderingContext2D,
  sim: Record<string, number>,
) {
  const maxX = Math.max(55, (sim.xEnd ?? 40) * 1.15)
  const scaleX = 8.4 / maxX
  const ox = -4.2
  const sledX = ox + (sim.x ?? 0) * scaleX
  const gateX = ox + 40 * scaleX

  // 1. Matte-Clay Base & Twin Rails
  cad.addBox('rail', { x: 0, y: -0.24, z: 0 }, { x: 9.4, y: 0.34, z: 2.6 }, 'clayLight')
  cad.addBox('rail', { x: 0, y: 0.02, z: -0.45 }, { x: 8.8, y: 0.14, z: 0.22 }, 'clayDark')
  cad.addBox('rail', { x: 0, y: 0.02, z: 0.45 }, { x: 8.8, y: 0.14, z: 0.22 }, 'clayDark')

  // 2. 40m Finish Gate
  cad.addBox('gate', { x: gateX, y: 0.65, z: -0.78 }, { x: 0.16, y: 1.25, z: 0.16 }, 'teal')
  cad.addBox('gate', { x: gateX, y: 0.65, z: 0.78 }, { x: 0.16, y: 1.25, z: 0.16 }, 'teal')
  cad.addBox('gate', { x: gateX, y: 1.24, z: 0 }, { x: 0.18, y: 0.16, z: 1.72 }, 'teal')

  // 3. 3D Matte-Clay Thruster Sled
  cad.addBox('sled', { x: sledX, y: 0.34, z: 0 }, { x: 1.45, y: 0.44, z: 1.05 }, 'clayLight')
  cad.addBox('sled', { x: sledX + 0.18, y: 0.66, z: 0 }, { x: 0.78, y: 0.26, z: 0.72 }, 'cobalt')
  cad.addBox('sled', { x: sledX - 0.82, y: 0.34, z: 0 }, { x: 0.24, y: 0.28, z: 0.62 }, 'graphite')

  cad.flush(ctx)

  // 4. Floating 3D x(t) parabola ribbon above the track
  const curvePts: Vec3[] = Array.from({ length: 28 }, (_, i) => {
    const tt = (4 * i) / 27
    const sx = sampleUniformAccel({ v0: sim.v0 ?? 2, a: sim.a ?? 4, duration: 4 }, tt).x
    return {
      x: ox + (i / 27) * 8.4,
      y: 1.35 + (sx / maxX) * 2.1,
      z: -0.9,
    }
  })
  cad.drawPolyline(ctx, 'xt_curve', curvePts, 'cobalt', 2.4, false, true)

  // 5. Volumetric Thruster Plume when a > 0
  const accel = sim.a ?? 0
  if (accel > 0) {
    const plumeLen = 0.6 + accel * 0.22
    cad.drawPolyline(
      ctx,
      'plume',
      [
        { x: sledX - 0.96, y: 0.34, z: 0 },
        { x: sledX - 0.96 - plumeLen, y: 0.34, z: 0 },
      ],
      'ember',
      5.5,
      false,
      true,
    )
  }

  // 6. Velocity Vector Arrow
  const velLen = Math.min(2.4, Math.max(0.4, (sim.v ?? 2) * 0.11))
  const velTip: Vec3 = { x: sledX + 0.78 + velLen, y: 0.36, z: 0 }
  cad.drawArrow(ctx, 'vel_vec', { x: sledX + 0.78, y: 0.36, z: 0 }, velTip, 'orange')

  // Register callout anchors
  cad.registerAnchor('sled', { x: sledX, y: 0.95, z: 0 })
  cad.registerAnchor('plume', { x: sledX - 1.3, y: 0.2, z: 0 })
  cad.registerAnchor('vel_vec', { x: velTip.x, y: 0.65, z: 0 })
  cad.registerAnchor('xt_curve', { x: 0.6, y: 2.6, z: -0.9 })
  cad.registerAnchor('gate', { x: gateX, y: 1.5, z: 0 })
}

export const ALL_PHYSICS_STUDIOS = [
  { config: PROJECTILE_STUDIO, render: renderProjectileCad },
  { config: SLED_ACCEL_STUDIO, render: renderSledAccelCad },
] as const
