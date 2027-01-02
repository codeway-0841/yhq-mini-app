import { useState, useEffect } from 'react'
import { Check } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { useT } from '../i18n'
import ModalShell from './ModalShell'
import { cn } from '../lib/cn'
import { haptics } from '../../platform/haptics'
import {
  APP_ICON_OPTIONS,
  applyAppIcon,
  getNativeAppIcon,
  normalizeAppIcon,
  type AppIconId,
} from '../../platform/app-icon'
import { playSound } from '../lib/sounds'

export type AppearanceTab = 'theme' | 'accent' | 'icons' | 'charts'
export type AccentColorId = 'black' | 'blue' | 'green' | 'orange'

interface AppearanceModalProps {
  onClose: () => void
  initialTab?: AppearanceTab
}

const ACCENT_OPTIONS: readonly {
  id: AccentColorId
  labelKey: 'accentColorBlack' | 'accentColorBlue' | 'accentColorGreen' | 'accentColorOrange'
  pillBg: string
  barBg: string
  knobBg: string
}[] = [
  { id: 'black',  labelKey: 'accentColorBlack',  pillBg: '#ffffff', barBg: '#090a0d', knobBg: '#090a0d' },
  { id: 'blue',   labelKey: 'accentColorBlue',   pillBg: '#1a7bf7', barBg: 'rgba(255,255,255,0.9)', knobBg: '#ffffff' },
  { id: 'green',  labelKey: 'accentColorGreen',  pillBg: '#28c840', barBg: 'rgba(255,255,255,0.9)', knobBg: '#ffffff' },
  { id: 'orange', labelKey: 'accentColorOrange', pillBg: '#ff9f0a', barBg: 'rgba(255,255,255,0.9)', knobBg: '#ffffff' },
] as const

function SelectedCheck() {
  return (
    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-pprimary text-ponprimary">
      <Check size={12} strokeWidth={3} />
    </span>
  )
}

export default function AppearanceModal({ onClose, initialTab = 'theme' }: AppearanceModalProps) {
  const settings = useAppStore((s) => s.settings)
  const updateSettings = useAppStore((s) => s.updateSettings)
  const tt = useT(settings.language)

  const [activeTab, setActiveTab] = useState<AppearanceTab>(initialTab)

  const currentTheme: 'system' | 'light' | 'dark' =
    settings.theme === 'system' ? 'system' : settings.theme === 'light' ? 'light' : 'dark'
  const currentAccent: AccentColorId =
    settings.accentColor === 'black' || settings.accentColor === 'green' || settings.accentColor === 'orange'
      ? settings.accentColor
      : 'blue'
  const currentChart = settings.chartStyle === 'bars' ? 'bars' : 'line'
  const currentIcon = normalizeAppIcon(settings.appIcon)

  // Native APK'da real faol launcher aliasini UI bilan sinxronlash
  useEffect(() => {
    if (activeTab !== 'icons') return
    let cancelled = false
    void getNativeAppIcon().then((nativeIcon) => {
      if (cancelled || !nativeIcon || nativeIcon === currentIcon) return
      updateSettings({ appIcon: nativeIcon })
    })
    return () => {
      cancelled = true
    }
  }, [activeTab, currentIcon, updateSettings])

  const selectTheme = (theme: 'system' | 'light' | 'dark') => {
    if (currentTheme === theme) return
    haptics.selection()
    playSound('click')
    updateSettings({ theme })
  }

  const selectAccent = (accentColor: AccentColorId) => {
    if (currentAccent === accentColor) return
    haptics.selection()
    playSound('click')
    updateSettings({ accentColor })
  }

  const selectChart = (chartStyle: 'line' | 'bars') => {
    if (settings.chartStyle === chartStyle) return
    haptics.selection()
    playSound('click')
    updateSettings({ chartStyle })
  }

  const selectIcon = (appIcon: AppIconId) => {
    if (currentIcon === appIcon) return
    haptics.selection()
    playSound('click')
    updateSettings({ appIcon })
    void applyAppIcon(appIcon)
  }

  const tabs: readonly { key: AppearanceTab; label: string }[] = [
    { key: 'theme', label: tt('appearanceTabTheme') },
    { key: 'accent', label: tt('appearanceTabAccent') },
    { key: 'icons', label: tt('appearanceTabIcons') },
    { key: 'charts', label: tt('appearanceTabCharts') },
  ]

  const cardClass = (selected: boolean) =>
    cn(
      'rounded-2xl border-2 bg-pcard p-2.5 text-left flex flex-col justify-between transition-[transform,border-color,background-color] duration-150 ease-out active:scale-[0.98]',
      selected
        ? 'border-pprimary'
        : 'border-[rgb(var(--p-fg-rgb)/0.14)] hover:border-[rgb(var(--p-fg-rgb)/0.28)]',
    )

  return (
    <ModalShell
      title={tt('appearanceTitle')}
      onClose={onClose}
      labelId="appearance-modal-title"
      closeLabel={tt('close')}
      showHeader
      zIndex={65}
      backdropClassName="bg-black/55 backdrop-blur-md"
      headerExtra={
        <div
          role="tablist"
          aria-label={tt('appearanceTitle')}
          className="relative z-10 mx-5 mb-4 mt-0.5 flex items-center rounded-full bg-[rgb(var(--p-fg-rgb)/0.07)] p-1"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  haptics.selection()
                  setActiveTab(tab.key)
                }}
                className={cn(
                  'flex-1 rounded-full py-1.5 text-center text-[13px] transition-[background-color,color,box-shadow] duration-150 ease-out',
                  isActive
                    ? 'bg-pprimary text-ponprimary font-semibold shadow-xs'
                    : 'text-pmuted font-medium hover:text-pfg',
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      }
    >
      <div className="relative z-10">
        {/* ══════════════ TAB 1: THEME (System / Light / Dark) ══════════════ */}
        {activeTab === 'theme' && (
          <div>
            <div className="grid grid-cols-3 gap-2.5">
              {/* System */}
              <button
                type="button"
                onClick={() => selectTheme('system')}
                aria-pressed={currentTheme === 'system'}
                className={cardClass(currentTheme === 'system')}
              >
                <div className="relative flex h-[76px] w-full overflow-hidden rounded-xl ring-1 ring-[rgb(var(--p-fg-rgb)/0.1)]">
                  {/* Left half: Light */}
                  <div className="flex w-1/2 flex-col justify-between bg-[#ffffff] p-2">
                    <div className="space-y-1.5">
                      <div className="h-2 w-7 rounded-full bg-[#111827]" />
                      <div className="h-1 w-8 rounded-full bg-[#cbd5e1]" />
                    </div>
                    <div className="h-1 w-5 rounded-full bg-[#cbd5e1]" />
                  </div>
                  {/* Right half: Dark */}
                  <div className="flex w-1/2 flex-col justify-between bg-[#0b0c10] p-2">
                    <div className="space-y-1.5">
                      <div className="h-2 w-4 rounded-full bg-[#f8fafc]" />
                      <div className="h-1 w-6 rounded-full bg-[#334155]" />
                    </div>
                    <div className="h-1 w-4 rounded-full bg-[#334155]" />
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-1 px-0.5">
                  <span className="truncate text-[13px] font-medium text-pfg">
                    {tt('themeSystem')}
                  </span>
                  {currentTheme === 'system' && <SelectedCheck />}
                </div>
              </button>

              {/* Light */}
              <button
                type="button"
                onClick={() => selectTheme('light')}
                aria-pressed={currentTheme === 'light'}
                className={cardClass(currentTheme === 'light')}
              >
                <div className="flex h-[76px] w-full flex-col justify-between rounded-xl bg-[#ffffff] p-2.5 ring-1 ring-black/10">
                  <div className="space-y-1.5">
                    <div className="h-2 w-8 rounded-full bg-[#111827]" />
                    <div className="h-1 w-11 rounded-full bg-[#cbd5e1]" />
                  </div>
                  <div className="h-1 w-6 rounded-full bg-[#cbd5e1]" />
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-1 px-0.5">
                  <span className="truncate text-[13px] font-medium text-pfg">
                    {tt('lightTheme')}
                  </span>
                  {currentTheme === 'light' && <SelectedCheck />}
                </div>
              </button>

              {/* Dark */}
              <button
                type="button"
                onClick={() => selectTheme('dark')}
                aria-pressed={currentTheme === 'dark'}
                className={cardClass(currentTheme === 'dark')}
              >
                <div className="flex h-[76px] w-full flex-col justify-between rounded-xl bg-[#0b0c10] p-2.5 ring-1 ring-white/10">
                  <div className="space-y-1.5">
                    <div className="h-2 w-8 rounded-full bg-[#f8fafc]" />
                    <div className="h-1 w-11 rounded-full bg-[#334155]" />
                  </div>
                  <div className="h-1 w-6 rounded-full bg-[#334155]" />
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-1 px-0.5">
                  <span className="truncate text-[13px] font-medium text-pfg">
                    {tt('darkTheme')}
                  </span>
                  {currentTheme === 'dark' && <SelectedCheck />}
                </div>
              </button>
            </div>

            <p className="mt-3.5 text-[13px] leading-relaxed text-pmuted">
              {tt('themeFootnote')}
            </p>
          </div>
        )}

        {/* ══════════════ TAB 2: ACCENT (Black / Blue / Green / Orange) ══════════════ */}
        {activeTab === 'accent' && (
          <div>
            <div className="grid grid-cols-2 gap-3">
              {ACCENT_OPTIONS.map((opt) => {
                const selected = currentAccent === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => selectAccent(opt.id)}
                    className={cardClass(selected)}
                  >
                    {/* Pill CTA + Toggle preview */}
                    <div
                      className="flex h-[84px] w-full flex-col items-center justify-center gap-2.5 rounded-xl ring-1 ring-white/10"
                      style={{ background: '#090a0d' }}
                    >
                      <span
                        className="flex h-5 w-14 items-center justify-center rounded-full"
                        style={{ background: opt.pillBg }}
                      >
                        <span
                          className="h-[2.5px] w-4 rounded-full"
                          style={{ background: opt.barBg }}
                        />
                      </span>
                      <span
                        className="flex h-6 w-10 items-center justify-end rounded-full p-[3px]"
                        style={{ background: opt.pillBg }}
                      >
                        <span
                          className="size-[18px] rounded-full shadow-xs"
                          style={{ background: opt.knobBg }}
                        />
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-1.5 px-1">
                      <span className="truncate text-[13px] font-medium text-pfg">
                        {tt(opt.labelKey)}
                      </span>
                      {selected && <SelectedCheck />}
                    </div>
                  </button>
                )
              })}
            </div>

            <p className="mt-3.5 text-[13px] leading-relaxed text-pmuted">
              {tt('accentFootnote')}
            </p>
          </div>
        )}

        {/* ══════════════ TAB 3: ICONS ══════════════ */}
        {activeTab === 'icons' && (
          <div>
            <div className="grid grid-cols-3 gap-2.5">
              {APP_ICON_OPTIONS.map((opt) => {
                const isSelected = currentIcon === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => selectIcon(opt.id)}
                    aria-pressed={isSelected}
                    className={cardClass(isSelected)}
                  >
                    <div
                      className={cn(
                        'mx-auto my-2 size-14 overflow-hidden rounded-2xl shadow-sm flex items-center justify-center',
                        opt.isLightSurface && 'ring-1 ring-black/10 dark:ring-white/15',
                      )}
                    >
                      <img
                        src={opt.previewSrc}
                        alt={tt(opt.labelKey)}
                        width={56}
                        height={56}
                        draggable={false}
                        className="size-full object-cover"
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-1 px-0.5">
                      <span className="truncate text-[13px] font-medium text-pfg">
                        {tt(opt.labelKey)}
                      </span>
                      {isSelected && <SelectedCheck />}
                    </div>
                  </button>
                )
              })}
            </div>

            <p className="mt-3.5 text-[13px] leading-relaxed text-pmuted">
              {tt('iconFootnote')}
            </p>
          </div>
        )}

        {/* ══════════════ TAB 4: CHART ══════════════ */}
        {activeTab === 'charts' && (
          <div>
            <div className="grid grid-cols-2 gap-3">
              {/* Line Card */}
              <button
                type="button"
                onClick={() => selectChart('line')}
                aria-pressed={currentChart === 'line'}
                className={cardClass(currentChart === 'line')}
              >
                <div className="flex h-[84px] w-full items-center justify-center rounded-xl bg-[rgb(var(--p-fg-rgb)/0.04)] p-2">
                  <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-lg bg-pcanvas p-1.5 ring-1 ring-[rgb(var(--p-fg-rgb)/0.1)]">
                    <svg viewBox="0 0 100 48" className="h-full w-full overflow-hidden text-pprimary" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="appearanceLineGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
                          <stop offset="100%" stopColor="currentColor" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 6 34 C 14 34, 18 28, 28 30 C 38 32, 44 24, 54 26 C 64 28, 70 18, 80 20 C 88 22, 92 12, 96 14 L 96 48 L 6 48 Z"
                        fill="url(#appearanceLineGrad)"
                      />
                      <path
                        d="M 6 34 C 14 34, 18 28, 28 30 C 38 32, 44 24, 54 26 C 64 28, 70 18, 80 20 C 88 22, 92 12, 96 14"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between px-1">
                  <span className="text-[13px] font-medium text-pfg">
                    {tt('chartLine')}
                  </span>
                  {currentChart === 'line' && <SelectedCheck />}
                </div>
              </button>

              {/* Bars Card */}
              <button
                type="button"
                onClick={() => selectChart('bars')}
                aria-pressed={currentChart === 'bars'}
                className={cardClass(currentChart === 'bars')}
              >
                <div className="flex h-[84px] w-full items-center justify-center rounded-xl bg-[rgb(var(--p-fg-rgb)/0.04)] p-2">
                  <div className="relative flex h-full w-full flex-col justify-end overflow-hidden rounded-lg bg-pcanvas p-2 ring-1 ring-[rgb(var(--p-fg-rgb)/0.1)]">
                    <div className="absolute left-2 right-2 top-2.5 border-b border-dashed border-pline" />
                    <div className="relative z-10 flex h-[38px] w-full items-end justify-between gap-1 px-0.5">
                      {[24, 38, 18, 56, 32, 78, 46, 92, 64].map((h, idx) => (
                        <div
                          key={idx}
                          style={{ height: `${h}%` }}
                          className="flex-1 rounded-t-[3px] rounded-b-[1px] bg-pprimary"
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between px-1">
                  <span className="text-[13px] font-medium text-pfg">
                    {tt('chartBars')}
                  </span>
                  {currentChart === 'bars' && <SelectedCheck />}
                </div>
              </button>
            </div>

            <p className="mt-3.5 text-[13px] leading-relaxed text-pmuted">
              {tt('chartFootnote')}
            </p>
          </div>
        )}
      </div>
    </ModalShell>
  )
}
