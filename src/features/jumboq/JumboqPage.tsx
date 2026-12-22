import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Camera,
  Check,
  Crosshair,
  Flame,
  RotateCcw,
  Share2,
  Sparkles,
  Target,
  Video,
  Wind,
} from 'lucide-react'
import { PageHeader } from '../../shared/components/ui/page-header'
import { Button } from '../../shared/components/ui/button'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import { cn } from '../../shared/lib/cn'
import { Ballistics3DEngine, type TelemetryFrame } from './ballistics3d'

type Lang = 'uz' | 'ru'
type StageId = 1 | 2 | 3

const COPY = {
  uz: {
    pageTitle: '3D Ballistika Jumbog\'i',
    pageSub: 'Real fizika · 3D interaktiv laboratoriya',
    stepLabel: (s: StageId) => `${s} / 3`,
    orbitHint: '3D sahnani barmoq bilan aylantiring',
    camOrbit: 'Erkin 3D',
    camTrack: 'Kuzatish',
    stages: {
      1: {
        badge: '1-JUMBOQ · KASHFIYOT',
        title: '3D nishonni aniq uring!',
        prompt: 'Nishon 34.6 metrda. To\'pni kerakli burchakka burib oting — formula yodlash shart emas.',
        target: 34.64,
        tolerance: 1.6,
        windAx: 0,
        v0: 20,
      },
      2: {
        badge: '2-JUMBOQ · 90° SIRI',
        title: 'Xuddi shu nishonni BOSHQA burchakda uring!',
        prompt: 'Oltin 3D iz saqlanib qoldi. Endi butunlay boshqa burchak bilan xuddi shu nuqtaga tushiring!',
        target: 34.64,
        tolerance: 1.6,
        windAx: 0,
        v0: 20,
      },
      3: {
        badge: '3-JUMBOQ · SHAMOL TUNNELI',
        title: 'Qarshi shamolda nishonni uring!',
        prompt: 'Qarshi shamol (-2.5 m/s²) trayektoriyani egadi. Burchak VA tezlik (v₀) ni moslab 28 metrga tushiring.',
        target: 28,
        tolerance: 1.8,
        windAx: -2.5,
        v0: 20,
      },
    },
    angle: 'Ko\'tarilish burchagi (θ)',
    speed: 'Chiqish tezligi (v₀)',
    fire: 'Otish',
    firing: 'Parvozda...',
    next: 'Keyingi bosqich',
    finish: 'Natijani ko\'rish',
    missShort: (d: number) => `${d.toFixed(1)} m yetmadi — uzoqroqqa oting!`,
    missLong: (d: number) => `${d.toFixed(1)} m o'tib ketdi — biroz qisqartiring!`,
    sameAngle: (a: number) => `${a}° ni allaqachon topdingiz! Endi BOSHQA burchakni sinang.`,
    hit1Title: 'Aniq nishon!',
    hit1Body: (a: number) => `${a}° da snaryad 34.6 metrga tushdi. Endi eng qiziq qonunni kashf qilamiz!`,
    hit2Title: 'Ahaa! 90° simmetriya qonuni!',
    hit2Body: (a1: number, a2: number) =>
      `${a1}° + ${a2}° = 90°! Bir-birini 90° ga to'ldiruvchi har qanday ikki burchak bir xil masofaga uchadi — biri pastdan tez, biri balanddan sekin!`,
    hit3Title: 'Usta muhandis!',
    hit3Body: 'Qarshi shamol tezlanishini burchak va v₀ bilan aniq kompensatsiya qildingiz.',
    doneTitle: '3/3 3D Jumboq yechildi!',
    doneSub: 'Siz fizika qonunini yodlamasdan, real 3D laboratoriyada kashf qildingiz.',
    shotsLabel: 'Urinishlar',
    timeLabel: 'Vaqt',
    lawTitle: 'Kashf qilingan qonun',
    lawText: 'α + β = 90° bo\'lsa, ikki xil burchakda otilgan jism aynan bir xil masofaga tushadi.',
    share: 'Do\'stga yuborish',
    copied: 'Nusxalandi — do\'stingizga tashlang!',
    replay: 'Qayta o\'ynash',
    windBadge: 'Shamol: -2.5 m/s²',
    hudDist: 'Masofa',
    hudHeight: 'Balandlik',
    hudSpeed: 'Tezlik',
    hudEk: 'Kinetik (Ek)',
    hudEp: 'Potensial (Ep)',
  },
  ru: {
    pageTitle: '3D Баллистика',
    pageSub: 'Реальная физика · 3D лаборатория',
    stepLabel: (s: StageId) => `${s} / 3`,
    orbitHint: 'Вращайте 3D-сцену пальцем',
    camOrbit: 'Свободно',
    camTrack: 'Слежение',
    stages: {
      1: {
        badge: 'ЗАГАДКА 1 · ОТКРЫТИЕ',
        title: 'Попади в 3D-мишень!',
        prompt: 'Мишень на 34.6 м. Наведи пушку и выстрели — без зубрёжки формул.',
        target: 34.64,
        tolerance: 1.6,
        windAx: 0,
        v0: 20,
      },
      2: {
        badge: 'ЗАГАДКА 2 · СЕКРЕТ 90°',
        title: 'Попади в ту же мишень под ДРУГИМ углом!',
        prompt: 'Золотая 3D-траектория осталась в воздухе. Найди второй угол для той же точки!',
        target: 34.64,
        tolerance: 1.6,
        windAx: 0,
        v0: 20,
      },
      3: {
        badge: 'ЗАГАДКА 3 · АЭРОТРУБА',
        title: 'Попади против встречного ветра!',
        prompt: 'Встречный ветер (-2.5 м/с²) искривляет траекторию. Подбери угол и скорость (v₀) для 28 м.',
        target: 28,
        tolerance: 1.8,
        windAx: -2.5,
        v0: 20,
      },
    },
    angle: 'Угол возвышения (θ)',
    speed: 'Начальная скорость (v₀)',
    fire: 'Выстрел',
    firing: 'В полёте...',
    next: 'Следующий этап',
    finish: 'Показать результат',
    missShort: (d: number) => `Недолёт ${d.toFixed(1)} м — попробуй дальше!`,
    missLong: (d: number) => `Перелёт ${d.toFixed(1)} м — попробуй ближе!`,
    sameAngle: (a: number) => `Угол ${a}° уже найден! Попробуй ДРУГОЙ угол.`,
    hit1Title: 'Точно в цель!',
    hit1Body: (a: number) => `Под углом ${a}° снаряд пролетел 34.6 м. Теперь главный секрет!`,
    hit2Title: 'Ага! Закон симметрии 90°!',
    hit2Body: (a1: number, a2: number) =>
      `${a1}° + ${a2}° = 90°! Любые два угла в сумме 90° дают одинаковую дальность — один летит низко и быстро, другой высоко и медленно!`,
    hit3Title: 'Уровень инженера!',
    hit3Body: 'Ты точно компенсировал встречный ветер сочетанием угла и скорости.',
    doneTitle: 'Все 3 3D-загадки решены!',
    doneSub: 'Ты открыл закон физики в реальной 3D-лаборатории.',
    shotsLabel: 'Попытки',
    timeLabel: 'Время',
    lawTitle: 'Открытый закон',
    lawText: 'Если α + β = 90°, два разных угла броска дают одинаковую дальность полёта.',
    share: 'Отправить другу',
    copied: 'Скопировано — отправь другу!',
    replay: 'Сыграть снова',
    windBadge: 'Ветер: -2.5 м/с²',
    hudDist: 'Дальность',
    hudHeight: 'Высота',
    hudSpeed: 'Скорость',
    hudEk: 'Кинетич. (Ek)',
    hudEp: 'Потенц. (Ep)',
  },
} as const

export default function JumboqPage() {
  const navigate = useNavigate()
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('yhq-lang')
      if (saved === 'ru') return 'ru'
    } catch { /* ignore */ }
    return 'uz'
  })

  const [stage, setStage] = useState<StageId>(1)
  const [angle, setAngle] = useState(20)
  const [v0, setV0] = useState(20)
  const [isFiring, setIsFiring] = useState(false)
  const [firstWinningAngle, setFirstWinningAngle] = useState<number | null>(null)
  const [stageCleared, setStageCleared] = useState(false)
  const [feedback, setFeedback] = useState<{ kind: 'hit' | 'miss'; title: string; body?: string } | null>(null)
  const [totalShots, setTotalShots] = useState(0)
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [elapsedSec, setElapsedSec] = useState(0)
  const [finished, setFinished] = useState(false)
  const [copiedToast, setCopiedToast] = useState(false)
  const [followCam, setFollowCam] = useState(false)
  const [telemetry, setTelemetry] = useState<TelemetryFrame>({
    x: 0,
    y: 0,
    speed: 20,
    vx: 18.8,
    vy: 6.8,
    ekRatio: 1,
    epRatio: 0,
    flightTime: 0,
  })

  const mountRef = useRef<HTMLDivElement | null>(null)
  const engineRef = useRef<Ballistics3DEngine | null>(null)
  const stageRef = useRef(stage)
  const angleRef = useRef(angle)
  const v0Ref = useRef(v0)
  const firstWinRef = useRef(firstWinningAngle)
  const langRef = useRef(lang)

  stageRef.current = stage
  angleRef.current = angle
  v0Ref.current = v0
  firstWinRef.current = firstWinningAngle
  langRef.current = lang

  const copy = COPY[lang]
  const cfg = copy.stages[stage]

  // Mount Three.js PBR 3D Engine
  useEffect(() => {
    const el = mountRef.current
    if (!el || finished) return

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light'
    const engine = new Ballistics3DEngine(el, isDark, {
      onTelemetry: (frame) => setTelemetry(frame),
      onImpact: (landingX) => {
        setIsFiring(false)
        const curStage = stageRef.current
        const curLang = langRef.current
        const c = COPY[curLang]
        const sCfg = c.stages[curStage]
        const diff = landingX - sCfg.target
        const isHit = Math.abs(diff) <= sCfg.tolerance
        const shotAngle = angleRef.current

        if (curStage === 2 && firstWinRef.current != null && Math.abs(shotAngle - firstWinRef.current) < 10) {
          engine.triggerImpactEffect(landingX, false)
          haptics.notify('warning')
          playSound('incorrect')
          setFeedback({ kind: 'miss', title: c.sameAngle(firstWinRef.current) })
          return
        }

        if (isHit) {
          engine.triggerImpactEffect(landingX, true)
          haptics.notify('success')
          playSound('correct')
          setStageCleared(true)
          if (curStage === 1) {
            setFirstWinningAngle(shotAngle)
            setFeedback({
              kind: 'hit',
              title: c.hit1Title,
              body: c.hit1Body(shotAngle),
            })
          } else if (curStage === 2) {
            setFeedback({
              kind: 'hit',
              title: c.hit2Title,
              body: c.hit2Body(firstWinRef.current ?? 30, shotAngle),
            })
          } else {
            setFeedback({
              kind: 'hit',
              title: c.hit3Title,
              body: c.hit3Body,
            })
          }
        } else {
          engine.triggerImpactEffect(landingX, false)
          haptics.notify('error')
          playSound('incorrect')
          setFeedback({
            kind: 'miss',
            title: diff < 0 ? c.missShort(Math.abs(diff)) : c.missLong(Math.abs(diff)),
          })
        }
      },
    })

    engineRef.current = engine
    engine.setStageConfig(cfg.target, cfg.tolerance, cfg.windAx)
    engine.setAim(angleRef.current, curSpeed(stageRef.current, v0Ref.current))

    const ro = new ResizeObserver(() => engine.resize())
    ro.observe(el)

    return () => {
      ro.disconnect()
      engine.dispose()
      engineRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])

  function curSpeed(s: StageId, speedVal: number) {
    return s === 3 ? speedVal : 20
  }

  // Sync cannon aim in real time
  useEffect(() => {
    engineRef.current?.setAim(angle, curSpeed(stage, v0))
  }, [angle, v0, stage])

  // Sync stage target & wind (only when stage changes, so Stage 1 winning arc stays visible!)
  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    engine.setStageConfig(cfg.target, cfg.tolerance, cfg.windAx)
    engine.clearTrails(stage === 2)
    if (stage === 2 && firstWinRef.current != null) {
      engine.lockGoldenArc(firstWinRef.current, 20, 0)
    }
  }, [stage, cfg.target, cfg.tolerance, cfg.windAx])

  const handleFire = useCallback(() => {
    const engine = engineRef.current
    if (!engine || isFiring || stageCleared) return
    haptics.impact('heavy')
    playSound('drag-released')
    setFeedback(null)
    setIsFiring(true)
    setTotalShots((n) => n + 1)
    engine.fire(angle, curSpeed(stage, v0), cfg.windAx)
  }, [angle, cfg.windAx, isFiring, stage, stageCleared, v0])

  const handleNext = () => {
    haptics.impact('light')
    playSound('continue')
    if (stage === 1) {
      setStage(2)
      setAngle(firstWinningAngle === 60 ? 20 : 45)
      setStageCleared(false)
      setFeedback(null)
    } else if (stage === 2) {
      setStage(3)
      setAngle(40)
      setV0(20)
      setStageCleared(false)
      setFeedback(null)
    } else {
      playSound('endstate')
      setElapsedSec(Math.max(1, Math.round((Date.now() - startedAt) / 1000)))
      setFinished(true)
    }
  }

  const handleReplay = () => {
    haptics.impact('light')
    setStage(1)
    setAngle(20)
    setV0(20)
    setFirstWinningAngle(null)
    setStageCleared(false)
    setFeedback(null)
    setTotalShots(0)
    setStartedAt(Date.now())
    setFinished(false)
  }

  const handleShare = async () => {
    haptics.impact('medium')
    const url = typeof window !== 'undefined' ? window.location.href : ''
    const text =
      lang === 'uz'
        ? `🎯 Men KIVVI 3D Ballistika jumbog'ining 3 bosqichini ${totalShots} ta urinishda (${elapsedSec} soniyada) yechdim! Sen 30° va 60° sirini topa olasanmi?\n${url}`
        : `🎯 Я прошёл все 3 этапа 3D-загадки KIVVI за ${totalShots} попыток (${elapsedSec} сек)! Сможешь раскрыть секрет 30° и 60°?\n${url}`

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: copy.pageTitle, text, url })
        return
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text)
      setCopiedToast(true)
      setTimeout(() => setCopiedToast(false), 2600)
    } catch { /* ignore */ }
  }

  const toggleFollowCam = () => {
    haptics.select()
    setFollowCam((prev) => {
      const next = !prev
      engineRef.current?.setFollowCamera(next)
      return next
    })
  }

  const stars = totalShots <= 4 ? 3 : totalShots <= 7 ? 2 : 1

  return (
    <div className="min-h-[100dvh] bg-pcanvas text-pfg flex flex-col">
      <PageHeader
        title={copy.pageTitle}
        subtitle={copy.pageSub}
        onBack={() => navigate('/')}
        actions={
          <button
            type="button"
            onClick={() => {
              haptics.select()
              setLang((l) => (l === 'uz' ? 'ru' : 'uz'))
            }}
            className="h-9 px-3 rounded-full bg-pcard border border-pline text-xs font-bold text-pfg cursor-pointer active:translate-y-[1px]"
          >
            {lang === 'uz' ? 'RU' : 'UZ'}
          </button>
        }
      />

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pb-8 pt-2 flex flex-col gap-3.5">
        {/* Progress bar */}
        <div className="flex items-center gap-2">
          {([1, 2, 3] as const).map((s) => {
            const done = finished || s < stage || (s === stage && stageCleared)
            const active = !finished && s === stage
            return (
              <div
                key={s}
                className={cn(
                  'h-2 flex-1 rounded-full transition-colors duration-300',
                  done ? 'bg-[#29cc57]' : active ? 'bg-[#3557ff]' : 'bg-pline',
                )}
              />
            )
          })}
          <span className="text-xs font-bold text-pmuted ml-1 tabular-nums">
            {finished ? '3 / 3' : copy.stepLabel(stage)}
          </span>
        </div>

        {finished ? (
          <section className="rounded-3xl bg-pcard border border-pline p-6 flex flex-col items-center text-center gap-4 max-w-md mx-auto w-full">
            <div className="size-16 rounded-2xl bg-[#29cc57]/15 text-[#29cc57] flex items-center justify-center">
              <Sparkles size={32} />
            </div>

            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map((i) => (
                <Flame
                  key={i}
                  size={28}
                  className={i <= stars ? 'text-[#f6b31f] fill-[#f6b31f]' : 'text-pline'}
                />
              ))}
            </div>

            <div>
              <h2 className="text-xl font-extrabold tracking-tight">{copy.doneTitle}</h2>
              <p className="text-sm text-pmuted mt-1 leading-relaxed">{copy.doneSub}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 w-full">
              <div className="rounded-2xl bg-psurface border border-pline p-3">
                <div className="text-xs text-pmuted font-medium">{copy.shotsLabel}</div>
                <div className="text-2xl font-extrabold tabular-nums mt-0.5">{totalShots}</div>
              </div>
              <div className="rounded-2xl bg-psurface border border-pline p-3">
                <div className="text-xs text-pmuted font-medium">{copy.timeLabel}</div>
                <div className="text-2xl font-extrabold tabular-nums mt-0.5">{elapsedSec}s</div>
              </div>
            </div>

            <div className="w-full rounded-2xl bg-[#3557ff]/10 border border-[#3557ff]/25 p-4 text-left">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#3557ff]">
                {copy.lawTitle}
              </div>
              <p className="text-sm font-semibold text-pfg mt-1 leading-relaxed">{copy.lawText}</p>
            </div>

            {copiedToast && (
              <div className="w-full rounded-xl bg-[#29cc57]/15 text-[#29cc57] text-xs font-bold py-2 px-3 flex items-center justify-center gap-1.5">
                <Check size={14} /> {copy.copied}
              </div>
            )}

            <div className="flex flex-col gap-2.5 w-full pt-1">
              <Button variant="primary" block onClick={handleShare}>
                <Share2 size={18} /> {copy.share}
              </Button>
              <Button variant="secondary" block onClick={handleReplay}>
                <RotateCcw size={18} /> {copy.replay}
              </Button>
            </div>
          </section>
        ) : (
          <>
            {/* Stage Prompt Header */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#3557ff]">
                  {cfg.badge}
                </span>
                {stage === 3 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 text-amber-500 px-2.5 py-0.5 text-[11px] font-bold">
                    <Wind size={12} /> {copy.windBadge}
                  </span>
                )}
              </div>
              <h2 className="text-lg font-extrabold leading-snug">{cfg.title}</h2>
              <p className="text-sm text-pmuted leading-relaxed">{cfg.prompt}</p>
            </div>

            {/* Photorealistic 3D WebGL Viewport + Live Physics Telemetry HUD */}
            <div className="relative rounded-3xl overflow-hidden border border-pline bg-[#0c111d] shadow-sm">
              <div
                ref={mountRef}
                className="w-full h-[300px] sm:h-[360px] touch-none cursor-grab active:cursor-grabbing"
              />

              {/* Top-left live telemetry HUD */}
              <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
                <div className="rounded-xl bg-[#0b101b]/85 border border-white/10 px-2.5 py-1 text-[11px] text-white tabular-nums">
                  <span className="text-white/60 mr-1">{copy.hudDist}:</span>
                  <span className="font-bold text-[#60a5fa]">{telemetry.x.toFixed(1)}m</span>
                </div>
                <div className="rounded-xl bg-[#0b101b]/85 border border-white/10 px-2.5 py-1 text-[11px] text-white tabular-nums">
                  <span className="text-white/60 mr-1">{copy.hudHeight}:</span>
                  <span className="font-bold text-[#34d399]">{telemetry.y.toFixed(1)}m</span>
                </div>
                <div className="rounded-xl bg-[#0b101b]/85 border border-white/10 px-2.5 py-1 text-[11px] text-white tabular-nums">
                  <span className="text-white/60 mr-1">{copy.hudSpeed}:</span>
                  <span className="font-bold text-[#fbbf24]">{telemetry.speed.toFixed(1)} m/s</span>
                </div>
              </div>

              {/* Top-right 3D camera controls */}
              <div className="absolute top-3 right-3 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleFollowCam}
                  className={cn(
                    'h-8 px-2.5 rounded-xl border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors',
                    followCam
                      ? 'bg-[#3557ff] border-[#3557ff] text-white'
                      : 'bg-[#0b101b]/85 border-white/15 text-white/85',
                  )}
                >
                  <Video size={13} /> {followCam ? copy.camTrack : copy.camOrbit}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    haptics.select()
                    engineRef.current?.resetCamera()
                  }}
                  aria-label="Reset camera"
                  className="size-8 rounded-xl bg-[#0b101b]/85 border border-white/15 text-white/85 flex items-center justify-center cursor-pointer"
                >
                  <Camera size={14} />
                </button>
              </div>

              {/* Bottom live energy conservation bar (Ek vs Ep) */}
              <div className="pointer-events-none absolute bottom-2.5 inset-x-3 flex items-center justify-between gap-3">
                <div className="flex-1 max-w-[230px] rounded-xl bg-[#0b101b]/85 border border-white/10 px-2.5 py-1.5">
                  <div className="flex justify-between text-[10px] font-bold text-white/80 mb-1">
                    <span className="text-[#60a5fa]">{copy.hudEk}</span>
                    <span className="text-[#34d399]">{copy.hudEp}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full overflow-hidden flex bg-white/10">
                    <div
                      className="h-full bg-[#3557ff] transition-[width] duration-75"
                      style={{ width: `${Math.round(telemetry.ekRatio * 100)}%` }}
                    />
                    <div
                      className="h-full bg-[#29cc57] transition-[width] duration-75"
                      style={{ width: `${Math.round(telemetry.epRatio * 100)}%` }}
                    />
                  </div>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-[#0b101b]/75 border border-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/75">
                  <Crosshair size={11} /> {copy.orbitHint}
                </span>
              </div>
            </div>

            {/* Feedback Banner */}
            {feedback && (
              <div
                className={cn(
                  'rounded-2xl p-3.5 border text-sm leading-relaxed',
                  feedback.kind === 'hit'
                    ? 'bg-[#29cc57]/12 border-[#29cc57]/35 text-pfg'
                    : 'bg-amber-500/12 border-amber-500/35 text-pfg',
                )}
              >
                <div className="font-extrabold flex items-center gap-1.5">
                  <Target size={16} className={feedback.kind === 'hit' ? 'text-[#29cc57]' : 'text-amber-500'} />
                  {feedback.title}
                </div>
                {feedback.body && <p className="text-xs text-pmuted mt-1 leading-relaxed">{feedback.body}</p>}
              </div>
            )}

            {/* Tactile Control Deck */}
            <div className="rounded-3xl bg-pcard border border-pline p-4 flex flex-col gap-4">
              <div>
                <div className="flex items-center justify-between text-sm font-bold mb-2">
                  <span>{copy.angle}</span>
                  <span className="text-[#3557ff] tabular-nums text-base">{angle}°</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={75}
                  step={5}
                  value={angle}
                  disabled={isFiring || stageCleared}
                  onChange={(e) => {
                    haptics.select()
                    setAngle(Number(e.target.value))
                  }}
                  className="w-full accent-[#3557ff] h-2 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-pmuted mt-1 tabular-nums">
                  <span>15°</span>
                  <span>30°</span>
                  <span>45°</span>
                  <span>60°</span>
                  <span>75°</span>
                </div>
              </div>

              {stage === 3 && (
                <div>
                  <div className="flex items-center justify-between text-sm font-bold mb-2">
                    <span>{copy.speed}</span>
                    <span className="text-[#3557ff] tabular-nums text-base">{v0} m/s</span>
                  </div>
                  <input
                    type="range"
                    min={16}
                    max={26}
                    step={1}
                    value={v0}
                    disabled={isFiring || stageCleared}
                    onChange={(e) => {
                      haptics.select()
                      setV0(Number(e.target.value))
                    }}
                    className="w-full accent-[#3557ff] h-2 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-pmuted mt-1 tabular-nums">
                    <span>16</span>
                    <span>20</span>
                    <span>26 m/s</span>
                  </div>
                </div>
              )}

              {stageCleared ? (
                <Button variant="primary" block onClick={handleNext}>
                  {stage === 3 ? copy.finish : copy.next}
                </Button>
              ) : (
                <Button variant="primary" block onClick={handleFire} disabled={isFiring}>
                  {isFiring ? copy.firing : copy.fire}
                </Button>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
