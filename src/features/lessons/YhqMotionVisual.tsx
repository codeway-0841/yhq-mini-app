import { useEffect, useState } from 'react'
import { cn } from '../../shared/lib/cn'
import { haptics } from '../../platform/haptics'

interface YhqMotionVisualProps {
  moduleId: number
  isRu: boolean
}

/** Modul 1: Yo'l belgilari — shakl va rang bo'yicha jonli klassifikator */
function SignsShapeMotion({ isRu }: { isRu: boolean }) {
  const shapes = [
    { id: 'warn', labelUz: 'Ogohlantiruvchi', labelRu: 'Предупреждающий', descUz: 'Qizil uchburchak — oldindagi xavf haqida ogohlantiradi', descRu: 'Красный треугольник — предупреждает об опасности', color: '#e5484d' },
    { id: 'ban', labelUz: 'Taqiqlovchi', labelRu: 'Запрещающий', descUz: 'Qizil doira — aniq harakatni taqiqlaydi', descRu: 'Красный круг — запрещает действие', color: '#e5484d' },
    { id: 'cmd', labelUz: 'Buyuruvchi', labelRu: 'Предписывающий', descUz: 'Ko‘k doira — majburiy yo‘nalishni ko‘rsatadi', descRu: 'Синий круг — указывает обязательное направление', color: '#3557ff' },
    { id: 'prio', labelUz: 'Imtiyoz', labelRu: 'Приоритет', descUz: 'Sariq romb — asosiy yo‘l ustunligini beradi', descRu: 'Жёлтый ромб — даёт преимущество главной дороги', color: '#f6b31f' },
  ] as const
  const [idx, setIdx] = useState(0)
  const cur = shapes[idx]

  return (
    <div className="my-4 flex flex-col items-center gap-3.5 py-2">
      <svg viewBox="0 0 120 100" className="h-[88px] w-[108px]" aria-hidden="true">
        {cur.id === 'warn' && (
          <>
            <polygon points="60,12 106,88 14,88" fill="#ffffff" stroke="#e5484d" strokeWidth="8" strokeLinejoin="round" />
            <text x="60" y="74" textAnchor="middle" fill="#141414" fontSize="34" fontWeight="900">!</text>
          </>
        )}
        {cur.id === 'ban' && (
          <>
            <circle cx="60" cy="50" r="38" fill="#ffffff" stroke="#e5484d" strokeWidth="8" />
            <text x="60" y="61" textAnchor="middle" fill="#141414" fontSize="28" fontWeight="900">60</text>
          </>
        )}
        {cur.id === 'cmd' && (
          <>
            <circle cx="60" cy="50" r="40" fill="#3557ff" />
            <path d="M60 72 L60 28 M46 42 L60 28 L74 42" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {cur.id === 'prio' && (
          <>
            <polygon points="60,8 102,50 60,92 18,50" fill="#ffffff" stroke="#141414" strokeWidth="4" />
            <polygon points="60,22 88,50 60,78 32,50" fill="#f6b31f" />
          </>
        )}
      </svg>

      <div className="grid w-full max-w-[340px] grid-cols-2 gap-2">
        {shapes.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => { setIdx(i); haptics.impact('light') }}
            className={cn(
              'cursor-pointer rounded-2xl border-2 px-3 py-2 text-[12.5px] font-extrabold transition-colors',
              idx === i
                ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.14)] text-pprimary'
                : 'border-pline bg-pcard text-pmuted',
            )}
          >
            {isRu ? s.labelRu : s.labelUz}
          </button>
        ))}
      </div>

      <p className="text-center text-[13px] font-bold text-pmuted">
        {isRu ? cur.descRu : cur.descUz}
      </p>
    </div>
  )
}

/** Modul 2: Chorrahalar — jonli ustunlik animatsiyasi */
function IntersectionPriorityMotion({ isRu }: { isRu: boolean }) {
  const [mode, setMode] = useState<'main' | 'right'>('main')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => (t + 1) % 80), 40)
    return () => window.clearInterval(id)
  }, [])

  const progressA = mode === 'main' ? Math.min(1, tick / 40) : Math.max(0, Math.min(1, (tick - 35) / 40))
  const progressB = mode === 'main' ? Math.max(0, Math.min(1, (tick - 38) / 40)) : Math.min(1, tick / 40)

  return (
    <div className="my-4 flex flex-col items-center gap-3.5 py-2">
      <div className="inline-flex rounded-full bg-psurface p-1">
        <button
          type="button"
          onClick={() => { setMode('main'); setTick(0); haptics.impact('light') }}
          className={cn(
            'cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold transition-colors',
            mode === 'main' ? 'bg-[#f6b31f] text-[#141414]' : 'text-pmuted',
          )}
        >
          {isRu ? 'Главная дорога' : 'Asosiy yo‘l'}
        </button>
        <button
          type="button"
          onClick={() => { setMode('right'); setTick(0); haptics.impact('light') }}
          className={cn(
            'cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold transition-colors',
            mode === 'right' ? 'bg-pprimary text-white' : 'text-pmuted',
          )}
        >
          {isRu ? 'Помеха справа' : 'O‘ng qo‘l qoidasi'}
        </button>
      </div>

      <svg viewBox="0 0 220 150" className="h-[140px] w-full max-w-[260px]" aria-hidden="true">
        <rect x="0" y="0" width="220" height="150" rx="18" fill="var(--p-card)" stroke="var(--p-line)" strokeWidth="2" />
        <rect x="85" y="0" width="50" height="150" fill="#2c2d31" />
        <rect x="0" y="50" width="220" height="50" fill="#2c2d31" />
        <line x1="110" y1="0" x2="110" y2="150" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.45" />
        <line x1="0" y1="75" x2="220" y2="75" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.45" />

        {mode === 'main' && (
          <polygon points="70,118 79,127 70,136 61,127" fill="#f6b31f" stroke="#ffffff" strokeWidth="2" />
        )}

        {/* Ko'k mashina (pastdan yuqoriga) */}
        <rect
          x="116"
          y={124 - progressA * 104}
          width="16"
          height="24"
          rx="5"
          fill="#3557ff"
        />
        {/* Yashil mashina (o'ngdan chapga) */}
        <rect
          x={182 - progressB * 150}
          y="56"
          width="24"
          height="16"
          rx="5"
          fill="#29cc57"
        />
      </svg>

      <p className="text-center text-[13px] font-bold text-pmuted">
        {mode === 'main'
          ? (isRu ? 'Синяя на главной — едет 1-й' : 'Ko‘k mashina asosiy yo‘lda — 1-bo‘lib o‘tadi')
          : (isRu ? 'Зелёная справа — едет 1-й' : 'Yashil mashina o‘ng tomonda — 1-bo‘lib o‘tadi')}
      </p>
    </div>
  )
}

/** Modul 3: To'xtash masofasi (5m / 15m) */
function ParkingDistanceMotion({ isRu }: { isRu: boolean }) {
  const spots = [
    { labelUz: 'Piyodalar o‘tish joyi', labelRu: 'Пешеходный переход', meters: 5, pct: 38 },
    { labelUz: 'Chorraha cheti', labelRu: 'Край перекрёстка', meters: 5, pct: 38 },
    { labelUz: 'Jamoat transporti bekati', labelRu: 'Остановка транспорта', meters: 15, pct: 86 },
  ] as const
  const [idx, setIdx] = useState(0)
  const cur = spots[idx]

  return (
    <div className="my-4 flex flex-col items-center gap-3 py-2">
      <div className="w-full max-w-[320px] rounded-2xl border-2 border-pline bg-pcard p-3.5">
        <div className="mb-2 flex items-center justify-between text-[12px] font-extrabold">
          <span className="text-pmuted">{isRu ? 'Минимум' : 'Minimal masofa'}</span>
          <span className="text-[#29cc57]">{cur.meters} m</span>
        </div>
        <div className="relative h-5 w-full overflow-hidden rounded-full bg-psurface">
          <div
            className="h-full rounded-full bg-[#29cc57] transition-all duration-300"
            style={{ width: `${cur.pct}%` }}
          />
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {spots.map((s, i) => (
          <button
            key={s.labelUz}
            type="button"
            onClick={() => { setIdx(i); haptics.impact('light') }}
            className={cn(
              'cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-extrabold transition-colors',
              idx === i ? 'bg-[#29cc57] text-white' : 'bg-psurface text-pmuted',
            )}
          >
            {isRu ? s.labelRu : s.labelUz}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Modul 6: Tezlik va tormoz yo'li — Brilliant Spring Bar Chart */
function BrakingBarChartMotion({ isRu }: { isRu: boolean }) {
  const speeds = [
    { kmh: 40, react: 11, brake: 9 },
    { kmh: 60, react: 17, brake: 20 },
    { kmh: 80, react: 22, brake: 36 },
    { kmh: 100, react: 28, brake: 56 },
  ] as const
  const [picked, setPicked] = useState(1)
  const cur = speeds[picked]

  return (
    <div className="my-4 flex flex-col items-center gap-3.5 py-2">
      <div className="flex h-[132px] w-full max-w-[320px] items-end justify-around gap-3 rounded-2xl border-2 border-pline bg-pcard px-4 pt-5 pb-3">
        {speeds.map((s, i) => {
          const total = s.react + s.brake
          const h = Math.round((total / 84) * 86)
          const active = picked === i
          return (
            <button
              key={s.kmh}
              type="button"
              onClick={() => { setPicked(i); haptics.impact('light') }}
              className="flex flex-1 cursor-pointer flex-col items-center gap-1.5"
            >
              <span className={cn('text-[11px] font-extrabold tabular-nums', active ? 'text-[#f6b31f]' : 'text-pmuted')}>
                {total}m
              </span>
              <div
                className={cn(
                  'w-full rounded-t-xl transition-all duration-300',
                  active ? 'bg-[#f6b31f]' : 'bg-psurface',
                )}
                style={{ height: `${h}px` }}
              />
              <span className={cn('text-[11.5px] font-extrabold tabular-nums', active ? 'text-pfg' : 'text-pmuted')}>
                {s.kmh}
              </span>
            </button>
          )
        })}
      </div>

      <p className="text-center text-[13px] font-bold text-pmuted">
        {isRu
          ? `${cur.kmh} км/ч → реакция ${cur.react} м + торможение ${cur.brake} м`
          : `${cur.kmh} km/soat → reaksiya ${cur.react} m + tormoz ${cur.brake} m`}
      </p>
    </div>
  )
}

export function YhqMotionVisual({ moduleId, isRu }: YhqMotionVisualProps) {
  if (moduleId === 1) return <SignsShapeMotion isRu={isRu} />
  if (moduleId === 2) return <IntersectionPriorityMotion isRu={isRu} />
  if (moduleId === 3) return <ParkingDistanceMotion isRu={isRu} />
  if (moduleId === 6) return <BrakingBarChartMotion isRu={isRu} />
  return null
}
