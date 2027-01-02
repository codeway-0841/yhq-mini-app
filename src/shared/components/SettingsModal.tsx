import { useEffect, useState, type ReactNode } from 'react'
import {
  Zap, Shuffle, Type, Globe, Flag, ChevronRight, Palette, Bell, Clock, MoveHorizontal, Smartphone, SlidersHorizontal,
} from 'lucide-react'
import AppearanceModal, { type AppearanceTab } from './AppearanceModal'
import { PremiumIcon } from './PremiumIcon'
import { useAppStore, type ApiSettings } from '../store/useAppStore'
import { useQuestionsStore } from '../store/useQuestionsStore'
import { openTelegramLink } from '../../platform/telegram'
import { config } from '../config'
import { requestNotificationPermission } from '../../platform/native'
import { useT } from '../i18n'
import { getAccentTheme } from '../config/themes'
import Toggle from './Toggle'
import PickerSheet, { UzFlag, RuFlag } from './PickerSheet'
import ModalShell from './ModalShell'
import { SpecCard } from './ui/spec'
import { Button } from './ui/button'
import { cn } from '../lib/cn'

type LucideIcon = typeof Zap
type PickerKey = 'fontStyle' | 'language' | 'accent' | 'reminderTime' | null

/** Qator — global chek qatori ritmi: 28px yumshoq chip + label + o'ngda boshqaruv. */
function Row({ icon: Icon, iconColor, label, children }: {
  icon: LucideIcon
  iconColor?: string
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <span
        aria-hidden="true"
        className={cn(
          'grid size-7 flex-none place-items-center rounded-full',
          !iconColor && 'bg-[rgb(var(--p-fg-rgb)/0.06)] text-pmuted',
        )}
        style={iconColor ? { background: `${iconColor}22`, color: iconColor } : undefined}
      >
        <Icon size={16} strokeWidth={1.9} />
      </span>
      <span className="flex-1 text-[15px] leading-tight text-pfg">{label}</span>
      {children}
    </div>
  )
}

export default function SettingsModal({ onClose, initialPicker = null }: { onClose: () => void; initialPicker?: PickerKey }) {
  // Selector'li obuna — whole-store EMAS
  const settings = useAppStore((s) => s.settings)
  const updateSettings = useAppStore((s) => s.updateSettings)
  const accent     = useAppStore((s) => s.accent)
  const isPremium  = useAppStore((s) => s.tariff === 'premium')
  const [local, setLocal] = useState<ApiSettings>({ ...settings })
  const [picker, setPicker] = useState<PickerKey>(initialPicker === 'accent' ? null : initialPicker)
  const [appearanceTab, setAppearanceTab] = useState<AppearanceTab | null>(initialPicker === 'accent' ? 'accent' : null)
  const tt = useT(local.language)

  useEffect(() => {
    setLocal((prev) => ({
      ...prev,
      theme: settings.theme,
      accentColor: settings.accentColor,
      chartStyle: settings.chartStyle,
      appIcon: settings.appIcon,
    }))
  }, [settings.theme, settings.accentColor, settings.chartStyle, settings.appIcon])

  // Escape tugmasi bilan yopish
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (appearanceTab) setAppearanceTab(null)
        else if (picker) setPicker(null)
        else onClose()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [appearanceTab, picker, onClose])

  const set = <K extends keyof ApiSettings>(key: K, val: ApiSettings[K]) =>
    setLocal((s) => ({ ...s, [key]: val }))

  const save = () => {
    updateSettings(local)
    if (local.language !== settings.language) {
      useQuestionsStore.getState().setLang(local.language)
    }
    onClose()
  }

  const fontStyleLabel = {
    default: tt('fontDefault'),
    jakarta: tt('fontJakarta'),
    rounded: tt('fontRounded'),
    grotesk: tt('fontGrotesk'),
    serif:   tt('fontSerif'),
    mono:    tt('fontMono'),
  }[local.fontStyle] ?? tt('fontDefault')
  const languageLabel  = { uz: tt('uzLang'), ru: tt('ruLang') }[local.language]

  const valueBtn = 'flex items-center gap-1 text-[12px] text-pmuted active:text-pfg transition-colors'

  return (
    <>
      <ModalShell
        title={tt('settingsTitle')}
        onClose={onClose}
        labelId="settings-title"
        closeLabel={tt('close')}
        footer={
          <Button block size="lg" variant="secondary" onClick={save}>
            {tt('saveBtn')}
          </Button>
        }
      >
        <div className="space-y-3.5 pt-1">
          {/* Card 1: Xatti-harakatlar */}
          <SpecCard>
            <Row icon={Zap} label={tt('noAnimation')}>
              <Toggle label={tt('noAnimation')} checked={!local.noAnimation} onChange={(enabled) => set('noAnimation', !enabled)} />
            </Row>
            <Row icon={Shuffle} label={tt('shuffleOptions')}>
              <Toggle label={tt('shuffleOptions')} checked={local.shuffleOptions} onChange={(v) => set('shuffleOptions', v)} />
            </Row>
            <Row icon={MoveHorizontal} label={tt('swipeNavigation')}>
              <Toggle label={tt('swipeNavigation')} checked={local.swipeToNavigate !== false} onChange={(v) => set('swipeToNavigate', v)} />
            </Row>
            <Row icon={Smartphone} label={tt('shakeToClear')}>
              <Toggle label={tt('shakeToClear')} checked={local.shakeToClear !== false} onChange={(v) => set('shakeToClear', v)} />
            </Row>
          </SpecCard>

          {/* Card 2: Ko'rinish va Til */}
          <SpecCard>
            {/* Shrift uslubi — picker */}
            <button className="w-full text-left" onClick={() => setPicker('fontStyle')} aria-label={`${tt('fontStyle')}: ${fontStyleLabel}`}>
              <Row icon={Type} label={tt('fontStyle')}>
                <span className={valueBtn}>{fontStyleLabel} <ChevronRight size={14} /></span>
              </Row>
            </button>

            {/* Ilova tili — picker */}
            <button className="w-full text-left" onClick={() => setPicker('language')} aria-label={`${tt('langLabel')}: ${languageLabel}`}>
              <Row icon={Globe} label={tt('langLabel')}>
                <span className={valueBtn}>{languageLabel} <ChevronRight size={14} /></span>
              </Row>
            </button>

            {/* Tashqi ko'rinish (Appearance) — Apple 4-tab sheet */}
            <button className="w-full text-left" onClick={() => setAppearanceTab('theme')} aria-label={tt('appearanceTitle')}>
              <Row icon={SlidersHorizontal} label={tt('appearanceTitle')}>
                <span className={valueBtn}>
                  {local.theme === 'system' ? tt('themeSystem') : local.theme === 'dark' ? tt('darkTheme') : tt('lightTheme')}
                  <ChevronRight size={14} />
                </span>
              </Row>
            </button>

            {/* Tema rangi (aksent) — Appearance > Accent tabiga o'tadi */}
            <button className="w-full text-left" onClick={() => setAppearanceTab('accent')} aria-label={`${tt('accentThemeLabel')}: ${getAccentTheme(accent).label[local.language]}`}>
              <Row icon={Palette} label={tt('accentThemeLabel')}>
                <span className={valueBtn}>
                  <span className="w-4 h-4 rounded-full shadow-2xs"
                    style={{ background: getAccentTheme(accent).color }} />
                  {getAccentTheme(accent).label[local.language]}
                  {!isPremium && <PremiumIcon size={12} className="text-pmuted" />}
                  <ChevronRight size={14} />
                </span>
              </Row>
            </button>
          </SpecCard>

          {/* Card 3: Eslatmalar va Yordam */}
          <SpecCard>
            {/* Kunlik eslatma — switch */}
            <Row icon={Bell} label={tt('dailyReminder')}>
              <Toggle checked={local.dailyReminder !== false}
                onChange={(c) => {
                  set('dailyReminder', c)
                  if (c) void requestNotificationPermission()
                }} />
            </Row>

            {/* Eslatma vaqti — faqat eslatma yoqiq bo'lsa */}
            {local.dailyReminder !== false && (
              <button className="w-full text-left" onClick={() => setPicker('reminderTime')} aria-label={`${tt('dailyReminderTime')}: ${local.dailyReminderTime || '20:00'}`}>
                <Row icon={Clock} label={tt('dailyReminderTime')}>
                  <span className={valueBtn}>{local.dailyReminderTime || '20:00'} <ChevronRight size={14} /></span>
                </Row>
              </button>
            )}

            {/* Xatolik haqida xabar — Row bilan bir xil ritm */}
            <button className="w-full text-left" onClick={() => openTelegramLink(`https://t.me/${config.botUsername}`)} aria-label={tt('reportIssue')}>
              <Row icon={Flag} label={tt('reportIssue')}>
                <ChevronRight size={14} className="text-pmuted" />
              </Row>
            </button>
          </SpecCard>
        </div>
      </ModalShell>

      {/* Picker sheet'lar */}
      {picker === 'fontStyle' && (
        <PickerSheet
          title={tt('fontStyle')}
          titleIcon={<Type size={18} />}
          value={local.fontStyle}
          onClose={() => setPicker(null)}
          onSelect={(v) => set('fontStyle', v as ApiSettings['fontStyle'])}
          options={[
            { value: 'default', label: tt('fontDefault') },
            { value: 'jakarta', label: tt('fontJakarta') },
            { value: 'rounded', label: tt('fontRounded') },
            { value: 'grotesk', label: tt('fontGrotesk') },
            { value: 'serif',   label: tt('fontSerif')   },
            { value: 'mono',    label: tt('fontMono')    },
          ]}
        />
      )}
      {picker === 'language' && (
        <PickerSheet
          title={tt('langLabel')}
          titleIcon={<Globe size={18} />}
          value={local.language}
          footnote={tt('languageFootnote')}
          onClose={() => setPicker(null)}
          onSelect={(v) => set('language', v as ApiSettings['language'])}
          options={[
            { value: 'uz', label: tt('uzLang'), leading: <UzFlag /> },
            { value: 'ru', label: tt('ruLang'), leading: <RuFlag /> },
          ]}
        />
      )}

      {picker === 'reminderTime' && (
        <PickerSheet
          title={tt('dailyReminderTime')}
          titleIcon={<Clock size={18} />}
          value={local.dailyReminderTime || '20:00'}
          onClose={() => setPicker(null)}
          onSelect={(v) => set('dailyReminderTime', v)}
          options={[
            { value: '08:00', label: '08:00', desc: tt('reminderMorning') },
            { value: '12:00', label: '12:00', desc: tt('reminderNoon') },
            { value: '18:00', label: '18:00', desc: tt('reminderEvening') },
            { value: '20:00', label: '20:00', desc: tt('reminderNight') },
            { value: '21:30', label: '21:30', desc: tt('reminderBeforeSleep') },
          ]}
        />
      )}

      {/* Tashqi ko'rinish modal (Theme / Accent / Icons / Chart) */}
      {appearanceTab && (
        <AppearanceModal
          initialTab={appearanceTab}
          onClose={() => setAppearanceTab(null)}
        />
      )}
    </>
  )
}
