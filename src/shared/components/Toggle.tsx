// iOS-uslub toggle — knob pozitsiyasi style orqali (brauzerdan mustaqil).
// ON: yashil/primary track + knob o'ngda · OFF: kulrang track + knob chapda.
import { playSound } from '../lib/sounds'
import { haptics } from '../../platform/haptics'

export default function Toggle({ checked, onChange = () => {}, size = 'md', label }: {
  checked: boolean
  onChange?: (checked: boolean) => void
  size?: 'sm' | 'md'
  /** Accessible name for screen readers */
  label?: string
}) {
  const trackCls = size === 'sm' ? 'w-9 h-5' : 'w-11 h-6'
  const knobPx   = size === 'sm' ? 16 : 20 // knob o'lchami (w/h)
  const padPx    = 2                       // ichki chet
  const travel   = (size === 'sm' ? 36 : 44) - knobPx - padPx * 2 // w-9=36, w-11=44

  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!checked}
      aria-label={label ?? 'Toggle'}
      onClick={() => {
        playSound(!checked ? 'toggle-on' : 'toggle-off')
        haptics.select()
        onChange(!checked)
      }}
      className={`relative flex-none ${trackCls} rounded-full transition-colors duration-200 active:scale-[0.96] ${
        checked ? 'bg-pprimary' : 'bg-[rgb(var(--p-line-rgb)/0.8)] dark:bg-psurface'
      }`}
    >
      <span
        className={`absolute top-1/2 -translate-y-1/2 rounded-full transition-transform duration-200 ${
          checked ? 'bg-ponprimary' : 'bg-white'
        }`}
        style={{
          width: knobPx,
          height: knobPx,
          left: padPx,
          boxShadow: '0 3px 8px rgba(0, 0, 0, 0.16), 0 1px 1px rgba(0, 0, 0, 0.12)',
          transform: `translateX(${checked ? travel : 0}px) translateY(-50%)`,
          transition: 'transform 0.24s cubic-bezier(0.32, 0.72, 0, 1)',
        }}
      />
    </button>
  )
}
