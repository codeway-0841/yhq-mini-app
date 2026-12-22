import type { ReactNode } from 'react'
import { cn } from '../../shared/lib/cn'
import type { WidgetEvaluationState } from './BrilliantWidgetEngines'

export function BrilliantStageCard({
  checked,
  className,
  children,
}: {
  checked: WidgetEvaluationState
  className?: string
  children: ReactNode
}) {
  return (
    <div
      data-evaluation={checked ?? undefined}
      className={cn('brilliant-stage-card w-full space-y-3.5', className)}
    >
      {children}
    </div>
  )
}

export function BrilliantReadoutPill({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: 'neutral' | 'primary' | 'emerald' | 'amber' | 'rose'
  className?: string
  children: ReactNode
}) {
  const toneCls =
    tone === 'primary'
      ? 'brilliant-readout-primary'
      : tone === 'emerald'
        ? 'bg-[#29cc57]/18 text-[#159942] dark:text-[#6ee7a0]'
        : tone === 'amber'
          ? 'bg-[#f59e0b]/18 text-[#b45309] dark:text-[#fcd34d]'
          : tone === 'rose'
            ? 'bg-[#ef4444]/18 text-[#dc2626] dark:text-[#fca5a5]'
            : 'bg-pcard text-pfg border border-pline'

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[12.5px] font-extrabold',
        toneCls,
        className,
      )}
    >
      {children}
    </span>
  )
}

export function BrilliantSliderRow({
  label,
  value,
  displayValue,
  min,
  max,
  step = 1,
  disabled,
  onChange,
}: {
  label: string
  value: number
  displayValue?: string
  min: number
  max: number
  step?: number
  disabled?: boolean
  onChange: (next: number) => void
}) {
  const pct = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-pcard px-3.5 py-2.5 border border-pline">
      <span className="min-w-[54px] font-mono text-[12.5px] font-extrabold text-pfg">
        {label}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, #3557ff 0%, #3557ff ${pct}%, var(--p-line, #dcdce0) ${pct}%, var(--p-line, #dcdce0) 100%)`,
        }}
        className="brilliant-slider flex-1"
      />
      <span className="brilliant-readout-primary min-w-[46px] rounded-xl px-2 py-0.5 text-center font-mono text-[12.5px] font-extrabold">
        {displayValue ?? String(value)}
      </span>
    </div>
  )
}

export function BrilliantTileButton({
  active = false,
  tone,
  checked,
  disabled,
  onClick,
  ariaLabel,
  className,
  children,
}: {
  active?: boolean
  tone?: 'solid'
  checked?: WidgetEvaluationState
  disabled?: boolean
  onClick: () => void
  ariaLabel?: string
  className?: string
  children: ReactNode
}) {
  const evalState = active && checked ? checked : undefined
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={active}
      data-active={active ? 'true' : 'false'}
      data-tone={tone}
      data-state={evalState}
      onClick={onClick}
      className={cn(
        'brilliant-tile-btn flex items-center justify-center gap-1.5 px-3 py-2.5 text-[13.5px] font-extrabold',
        className,
      )}
    >
      {children}
    </button>
  )
}
