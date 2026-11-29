import { useState } from 'react'
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import { cn } from '../../shared/lib/cn'

interface PhoneticsPuzzle {
  promptUz: string
  promptRu: string
  hintUz: string
  hintRu: string
  tiles: Array<{ id: string; label: string; isTarget: boolean }>
}

const PUZZLES: PhoneticsPuzzle[] = [
  {
    promptUz: 'Barcha UNLI (гласные) harflarni bosing va tekshiring:',
    promptRu: 'Нажмите на все ГЛАСНЫЕ буквы и проверьте:',
    hintUz: 'А, О, У — unli tovushlar (havo to‘siqsiz chiqadi). Б, К — undoshlar.',
    hintRu: 'А, О, У — гласные (воздух проходит свободно). Б, К — согласные.',
    tiles: [
      { id: '1', label: 'А', isTarget: true },
      { id: '2', label: 'Б', isTarget: false },
      { id: '3', label: 'О', isTarget: true },
      { id: '4', label: 'К', isTarget: false },
      { id: '5', label: 'У', isTarget: true },
    ],
  },
  {
    promptUz: 'JARANGSIZ (глухие) undoshlarni bosing:',
    promptRu: 'Выберите ГЛУХИЕ согласные:',
    hintUz: 'П, Т, К — jarangsiz (ovoz paychalari tebranmaydi). Б, Д — jarangli.',
    hintRu: 'П, Т, К — глухие согласные. Б, Д — звонкие.',
    tiles: [
      { id: '1', label: 'П', isTarget: true },
      { id: '2', label: 'Б', isTarget: false },
      { id: '3', label: 'Т', isTarget: true },
      { id: '4', label: 'Д', isTarget: false },
      { id: '5', label: 'К', isTarget: true },
    ],
  },
  {
    promptUz: '«МОЛОКО» so‘zida urg‘u (ударение) tushgan bo‘g‘inni bosing:',
    promptRu: 'Нажмите на ударный слог в слове «МОЛОКО»:',
    hintUz: 'Мо-ло-КО — oxirgi «КО» bo‘g‘iniga urg‘u tushadi!',
    hintRu: 'Мо-ло-КО — ударение падает на последний слог «КО»!',
    tiles: [
      { id: '1', label: 'МО', isTarget: false },
      { id: '2', label: 'ЛО', isTarget: false },
      { id: '3', label: 'КО', isTarget: true },
    ],
  },
]

/**
 * Brilliant Android 1:1 jonli Rus tili fonetika & so'z laboratoriyasi.
 * Magnit harf/bo'g'in plitkalari bosilganda jonli to'lqin va 3D reaksiya beradi.
 */
export function RusInteractiveLab({
  blockId,
  sectionIndex,
  ru,
}: {
  blockId: number
  sectionIndex: number
  ru: boolean
}) {
  const puzzle = PUZZLES[(blockId + sectionIndex) % PUZZLES.length]
  const [selected, setSelected] = useState<string[]>([])
  const [checked, setChecked] = useState(false)

  const targetIds = puzzle.tiles.filter((t) => t.isTarget).map((t) => t.id)
  const isCorrect =
    checked &&
    selected.length === targetIds.length &&
    targetIds.every((id) => selected.includes(id))

  const toggle = (id: string) => {
    if (isCorrect) return
    setChecked(false)
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    haptics.impact('light')
    playSound('click')
  }

  const handleCheck = () => {
    if (selected.length === 0) return
    setChecked(true)
    const ok = selected.length === targetIds.length && targetIds.every((id) => selected.includes(id))
    if (ok) {
      playSound('correct')
      haptics.success()
    } else {
      playSound('incorrect')
      haptics.error()
    }
  }

  const handleReset = () => {
    setSelected([])
    setChecked(false)
    haptics.impact('light')
  }

  return (
    <div className="mb-5 flex flex-col gap-3 rounded-3xl border-2 border-pline bg-pcard p-4 shadow-[0_3px_0_var(--p-line)]">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.06em] text-pprimary">
          <Sparkles size={14} strokeWidth={2.4} />
          {ru ? 'Живая лаборатория' : 'Jonli laboratoriya'}
        </span>
        {(selected.length > 0 || checked) && (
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

      <p className="text-[15.5px] font-bold leading-snug text-pfg">
        {ru ? puzzle.promptRu : puzzle.promptUz}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2.5 py-2">
        {puzzle.tiles.map((tile) => {
          const isPicked = selected.includes(tile.id)
          const showRight = checked && tile.isTarget
          const showWrong = checked && isPicked && !tile.isTarget
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => toggle(tile.id)}
              aria-pressed={isPicked}
              className={cn(
                'min-w-[54px] h-14 px-4 rounded-2xl border-2 font-display text-[20px] font-extrabold transition-[transform,background-color,border-color,box-shadow] duration-100 cursor-pointer select-none',
                showRight
                  ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess shadow-[0_3px_0_rgb(var(--p-success-rgb)/0.4)] -translate-y-0.5'
                  : showWrong
                    ? 'border-pdanger bg-[rgb(var(--p-danger-rgb)/0.14)] text-pdanger shadow-none'
                    : isPicked
                      ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary shadow-[0_3px_0_rgb(var(--p-primary-rgb)/0.45)] -translate-y-0.5'
                      : 'border-pline bg-psurface text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
              )}
            >
              {tile.label}
            </button>
          )
        })}
      </div>

      {!checked ? (
        <button
          type="button"
          disabled={selected.length === 0}
          onClick={handleCheck}
          className={cn(
            'h-11 w-full rounded-full text-[14.5px] font-bold transition-[transform,background-color] duration-100 active:translate-y-[2px]',
            selected.length > 0
              ? 'cursor-pointer bg-[#383838] text-white shadow-[0_3px_0_0_#000000] active:shadow-none dark:bg-[#f2f2f2] dark:text-[#141414] dark:shadow-[0_3px_0_0_#b3b3b3]'
              : 'cursor-default bg-psurface text-pmuted',
          )}
        >
          {ru ? 'Проверить' : 'Tekshirish'}
        </button>
      ) : (
        <div
          className={cn(
            'rounded-2xl p-3 text-[13px] leading-snug',
            isCorrect ? 'bg-[rgb(var(--p-success-rgb)/0.14)] text-pfg' : 'bg-psurface text-pfg',
          )}
        >
          <p className={cn('flex items-center gap-1.5 font-extrabold', isCorrect ? 'text-psuccess' : 'text-pfg')}>
            {isCorrect && <CheckCircle2 size={15} />}
            {isCorrect ? (ru ? 'Верно!' : 'To‘g‘ri!') : (ru ? 'Попробуйте ещё раз' : 'Yana urinib ko‘ring')}
          </p>
          <p className="mt-1 text-pmuted">{ru ? puzzle.hintRu : puzzle.hintUz}</p>
        </div>
      )}
    </div>
  )
}
