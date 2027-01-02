import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import ModalShell from './ModalShell'
import { SpecCard, SpecRow } from './ui/spec'

export interface PickerOption {
  value:   string
  label:   string
  desc?:   string
  icon?:   ReactNode
  /** Full-bleed circular media (e.g. country flag) rendered without tinted chip padding */
  leading?: ReactNode
}

export function UzFlag() {
  return (
    <svg viewBox="0 0 28 28" className="size-7 shrink-0 rounded-full" aria-hidden="true">
      <clipPath id="pickerUzFlag"><circle cx="14" cy="14" r="14" /></clipPath>
      <g clipPath="url(#pickerUzFlag)">
        <rect width="28" height="9.3" y="0" fill="#1EB5E8" />
        <rect width="28" height="1" y="9.3" fill="#CE1126" />
        <rect width="28" height="7.4" y="10.3" fill="#FFFFFF" />
        <rect width="28" height="1" y="17.7" fill="#CE1126" />
        <rect width="28" height="9.3" y="18.7" fill="#1EB53A" />
        <circle cx="7.5" cy="4.7" r="2.6" fill="#FFFFFF" />
        <circle cx="8.6" cy="4.7" r="2.1" fill="#1EB5E8" />
      </g>
    </svg>
  )
}

export function RuFlag() {
  return (
    <svg viewBox="0 0 28 28" className="size-7 shrink-0 rounded-full" aria-hidden="true">
      <clipPath id="pickerRuFlag"><circle cx="14" cy="14" r="14" /></clipPath>
      <g clipPath="url(#pickerRuFlag)">
        <rect width="28" height="9.33" y="0" fill="#FFFFFF" />
        <rect width="28" height="9.34" y="9.33" fill="#0039A6" />
        <rect width="28" height="9.33" y="18.67" fill="#D52B1E" />
      </g>
    </svg>
  )
}

export default function PickerSheet({ title, titleIcon: _titleIcon, options, value, footnote, onSelect, onClose }: {
  title:    string
  titleIcon?: ReactNode
  options:  PickerOption[]
  value:    string
  footnote?: string
  onSelect: (value: string) => void
  onClose:  () => void
}) {
  return (
    <ModalShell
      title={title}
      onClose={onClose}
      labelId="picker-title"
      closeLabel="Yopish"
      showHeader
      zIndex={65}
      backdropClassName="bg-black/55 backdrop-blur-md"
    >
      <SpecCard>
        {options.map((opt) => {
          const selected = opt.value === value
          if (opt.leading) {
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={selected}
                onClick={() => { onSelect(opt.value); onClose() }}
                className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors active:bg-[rgb(var(--p-fg-rgb)/0.04)]"
              >
                {opt.leading}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium leading-tight text-pfg">{opt.label}</span>
                  {opt.desc ? (
                    <span className="mt-0.5 block truncate text-[12px] leading-tight text-pmuted">{opt.desc}</span>
                  ) : null}
                </span>
                {selected ? (
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-pprimary text-ponprimary">
                    <Check size={12} strokeWidth={3} />
                  </span>
                ) : null}
              </button>
            )
          }
          return (
            <SpecRow
              key={opt.value}
              icon={opt.icon}
              tone={selected ? 'primary' : 'neutral'}
              label={opt.label}
              hint={opt.desc}
              selected={selected}
              value={
                selected ? (
                  <span className="flex size-5 items-center justify-center rounded-full bg-pprimary text-ponprimary">
                    <Check size={12} strokeWidth={3} />
                  </span>
                ) : undefined
              }
              onClick={() => { onSelect(opt.value); onClose() }}
            />
          )
        })}
      </SpecCard>
      {footnote ? (
        <p className="mt-3.5 px-1 text-[13px] leading-relaxed text-pmuted">
          {footnote}
        </p>
      ) : null}
    </ModalShell>
  )
}
