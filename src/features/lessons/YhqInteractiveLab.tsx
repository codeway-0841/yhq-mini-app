import { useState } from 'react'
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import { cn } from '../../shared/lib/cn'

interface CarSpec {
  id: 'A' | 'B'
  label: string
  color: string
  /** SVG joylashuvi va harakat yo'nalishi */
  x: number
  y: number
  dx: number
  dy: number
  rotation: number
}

interface YhqScenario {
  sign: 'main-road' | 'stop' | 'green-light'
  promptUz: string
  promptRu: string
  hintUz: string
  hintRu: string
  correctCar: 'A' | 'B'
  cars: [CarSpec, CarSpec]
}

const SCENARIOS: YhqScenario[] = [
  {
    sign: 'main-road',
    promptUz: 'Qaysi mashina chorrahadan BIRINCHI o‘tadi? Mashinani bosing.',
    promptRu: 'Какая машина проедет перекрёсток ПЕРВОЙ? Нажмите на машину.',
    hintUz: 'Sariq romb — «Asosiy yo‘l» belgisi. Asosiy yo‘ldagi A mashina birinchi o‘tadi.',
    hintRu: 'Жёлтый ромб — «Главная дорога». Машина A на главной дороге едет первой.',
    correctCar: 'A',
    cars: [
      { id: 'A', label: 'A', color: '#3557ff', x: 74, y: 122, dx: 170, dy: 0, rotation: 0 },
      { id: 'B', label: 'B', color: '#f6b31f', x: 162, y: 204, dx: 0, dy: -145, rotation: -90 },
    ],
  },
  {
    sign: 'stop',
    promptUz: 'STOP belgisi oldida qaysi mashina yo‘l berishi SHART? Birinchi o‘tadiganini bosing.',
    promptRu: 'Кто проедет ПЕРВЫМ перед знаком STOP? Нажмите на машину.',
    hintUz: 'B mashina oldida STOP belgisi bor — u to‘xtaydi, A mashina birinchi o‘tadi.',
    hintRu: 'Перед машиной B знак STOP — она уступает, машина A проезжает первой.',
    correctCar: 'A',
    cars: [
      { id: 'A', label: 'A', color: '#29cc57', x: 74, y: 122, dx: 170, dy: 0, rotation: 0 },
      { id: 'B', label: 'B', color: '#ef4444', x: 162, y: 204, dx: 0, dy: -145, rotation: -90 },
    ],
  },
  {
    sign: 'green-light',
    promptUz: 'Svetoforning yashil chirog‘i yondi — qaysi mashina harakatlanadi?',
    promptRu: 'Загорелся зелёный сигнал светофора — какая машина начинает движение?',
    hintUz: 'B mashina yo‘nalishida yashil chiroq yongan — B birinchi o‘tadi.',
    hintRu: 'В направлении машины B горит зелёный — она проезжает первой.',
    correctCar: 'B',
    cars: [
      { id: 'A', label: 'A', color: '#f6b31f', x: 74, y: 122, dx: 170, dy: 0, rotation: 0 },
      { id: 'B', label: 'B', color: '#3557ff', x: 162, y: 204, dx: 0, dy: -145, rotation: -90 },
    ],
  },
]

/**
 * Brilliant Android 1:1 jonli interaktiv YHQ chorraha laboratoriyasi.
 * O'quvchi mashinani bevosita SVG chizmada bosadi, "Tekshirish"da mashina
 * jonli harakatlanib natijani ko'rsatadi.
 */
export function YhqInteractiveLab({
  moduleId,
  lessonIdx,
  ru,
}: {
  moduleId: number
  lessonIdx: number
  ru: boolean
}) {
  const scenario = SCENARIOS[(moduleId + lessonIdx) % SCENARIOS.length]
  const [picked, setPicked] = useState<'A' | 'B' | null>(null)
  const [checked, setChecked] = useState(false)

  const isCorrect = checked && picked === scenario.correctCar
  const isWrong = checked && picked !== null && picked !== scenario.correctCar

  const handlePick = (carId: 'A' | 'B') => {
    if (isCorrect) return
    setPicked(carId)
    setChecked(false)
    haptics.impact('light')
    playSound('click')
  }

  const handleCheck = () => {
    if (!picked) return
    setChecked(true)
    if (picked === scenario.correctCar) {
      playSound('correct')
      haptics.success()
    } else {
      playSound('incorrect')
      haptics.error()
    }
  }

  const handleReset = () => {
    setPicked(null)
    setChecked(false)
    haptics.impact('light')
  }

  return (
    <div className="mt-5 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.06em] text-pprimary">
          <Sparkles size={14} strokeWidth={2.4} />
          {ru ? 'Интерактивная задача' : 'Interaktiv mashq'}
        </span>
        {(picked || checked) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-[12px] font-bold text-pmuted transition-colors hover:text-pfg cursor-pointer"
          >
            <RotateCcw size={13} />
            {ru ? 'Сначала' : 'Qaytadan'}
          </button>
        )}
      </div>

      <p className="text-[16px] font-bold leading-snug text-pfg">
        {ru ? scenario.promptRu : scenario.promptUz}
      </p>

      {/* Pure-canvas jonli SVG chorraha simulyatori */}
      <div className="relative mx-auto w-full max-w-[340px] select-none">
        <svg
          viewBox="0 0 320 260"
          className="h-auto w-full overflow-visible rounded-3xl bg-[#1a1d24] shadow-xs"
          role="img"
          aria-label={ru ? 'Интерактивный перекрёсток' : 'Interaktiv chorraha'}
        >
          {/* Asfalt yo'llar */}
          <rect x="0" y="92" width="320" height="76" fill="#2c313c" />
          <rect x="122" y="0" width="76" height="260" fill="#2c313c" />

          {/* Markaziy chiziqlar */}
          <line x1="0" y1="130" x2="115" y2="130" stroke="#9ca3af" strokeWidth="2.5" strokeDasharray="10 8" />
          <line x1="205" y1="130" x2="320" y2="130" stroke="#9ca3af" strokeWidth="2.5" strokeDasharray="10 8" />
          <line x1="160" y1="0" x2="160" y2="85" stroke="#9ca3af" strokeWidth="2.5" strokeDasharray="10 8" />
          <line x1="160" y1="175" x2="160" y2="260" stroke="#9ca3af" strokeWidth="2.5" strokeDasharray="10 8" />

          {/* To'g'ri javobda jonli harakat izi */}
          {isCorrect && (
            <line
              x1={scenario.correctCar === 'A' ? 74 : 162}
              y1={scenario.correctCar === 'A' ? 122 : 204}
              x2={scenario.correctCar === 'A' ? 265 : 162}
              y2={scenario.correctCar === 'A' ? 122 : 42}
              stroke="#29cc57"
              strokeWidth="4"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
          )}

          {/* Yo'l belgisi / Svetofor */}
          {scenario.sign === 'main-road' && (
            <g transform="translate(88 64)">
              <rect x="-12" y="-12" width="24" height="24" rx="4" transform="rotate(45)" fill="#ffffff" stroke="#111827" strokeWidth="2" />
              <rect x="-8" y="-8" width="16" height="16" rx="2" transform="rotate(45)" fill="#f6b31f" />
            </g>
          )}
          {scenario.sign === 'stop' && (
            <g transform="translate(216 196)">
              <polygon points="-9,-14 9,-14 14,-9 14,9 9,14 -9,14 -14,9 -14,-9" fill="#ef4444" stroke="#ffffff" strokeWidth="2" />
              <text x="0" y="4" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="900">STOP</text>
            </g>
          )}
          {scenario.sign === 'green-light' && (
            <g transform="translate(216 184)">
              <rect x="-10" y="-18" width="20" height="36" rx="6" fill="#111827" stroke="#4b5563" strokeWidth="1.5" />
              <circle cx="0" cy="-9" r="4" fill="#374151" />
              <circle cx="0" cy="0" r="4" fill="#374151" />
              <circle cx="0" cy="9" r="4.5" fill="#29cc57" />
            </g>
          )}

          {/* Interaktiv mashinalar (bosiladi va jonli yuradi!) */}
          {scenario.cars.map((car) => {
            const isSelected = picked === car.id
            const shouldMove = isCorrect && car.id === scenario.correctCar
            const tx = shouldMove ? car.x + car.dx : car.x
            const ty = shouldMove ? car.y + car.dy : car.y
            return (
              <g
                key={car.id}
                role="button"
                tabIndex={0}
                aria-label={`${ru ? 'Машина' : 'Mashina'} ${car.label}`}
                onClick={() => handlePick(car.id)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handlePick(car.id) }}
                style={{
                  transform: `translate(${tx}px, ${ty}px) rotate(${car.rotation}deg)`,
                  transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
                  cursor: isCorrect ? 'default' : 'pointer',
                }}
              >
                {isSelected && (
                  <rect
                    x="-28"
                    y="-19"
                    width="56"
                    height="38"
                    rx="12"
                    fill="none"
                    stroke={isWrong ? '#ef4444' : isCorrect ? '#29cc57' : '#ffffff'}
                    strokeWidth="3"
                  />
                )}
                <rect x="-22" y="-13" width="44" height="26" rx="8" fill={car.color} />
                <rect x="-10" y="-10" width="20" height="20" rx="4" fill="rgba(255,255,255,0.26)" />
                {/* Faralar */}
                <circle cx="20" cy="-7" r="2.5" fill="#fef08a" />
                <circle cx="20" cy="7" r="2.5" fill="#fef08a" />
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="900"
                  transform={`rotate(${-car.rotation})`}
                >
                  {car.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Brilliant uslubidagi tezkor Tekshirish / Feedback */}
      {!checked ? (
        <button
          type="button"
          disabled={!picked}
          onClick={handleCheck}
          className={cn(
            'h-12 w-full rounded-full text-[15px] font-bold transition-[transform,background-color] duration-100 active:translate-y-[2px]',
            picked
              ? 'cursor-pointer bg-[#383838] text-white shadow-[0_3px_0_0_#000000] active:shadow-none dark:bg-[#f2f2f2] dark:text-[#141414] dark:shadow-[0_3px_0_0_#b3b3b3]'
              : 'cursor-default bg-psurface text-pmuted',
          )}
        >
          {ru ? 'Проверить' : 'Tekshirish'}
        </button>
      ) : (
        <div
          className={cn(
            'rounded-2xl p-3.5 text-[13.5px] leading-snug',
            isCorrect
              ? 'bg-[rgb(var(--p-success-rgb)/0.14)] text-pfg'
              : 'bg-psurface text-pfg',
          )}
        >
          <p className={cn('flex items-center gap-1.5 font-extrabold', isCorrect ? 'text-psuccess' : 'text-pfg')}>
            {isCorrect && <CheckCircle2 size={16} />}
            {isCorrect ? (ru ? 'Верно! Отлично!' : 'To‘g‘ri! Ajoyib!') : (ru ? 'Попробуйте ещё раз' : 'Yana urinib ko‘ring')}
          </p>
          <p className="mt-1 text-pmuted">{ru ? scenario.hintRu : scenario.hintUz}</p>
        </div>
      )}
    </div>
  )
}
