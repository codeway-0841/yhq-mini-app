import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { goBack } from '../../shared/lib/navigation'
import {
  BookOpen,
  Ticket,
  Swords,
  HeartCrack,
  GraduationCap,
  LibraryBig,
  Bookmark,
  Signpost,
  Hash,
  Radio,
  CarFront,
  Clapperboard,
  Blocks,
  Puzzle,
  Sparkles,
  RotateCcw,
} from 'lucide-react'
import { useAppStore } from '../../shared/store/useAppStore'
import { useSubjectStore } from '../../shared/store/useSubjectStore'
import { useToast } from '../../shared/components/ToastContainer'
import { useT } from '../../shared/i18n'
import { PageHeader } from '../../shared/components/ui/page-header'
import { clearOnboardingDraft } from '../onboarding'
import { ModeGridCard } from './components/GridCards'

export default function ModesPage() {
  const navigate = useNavigate()
  const language = useAppStore((s) => s.settings.language)
  const savedQuestions = useAppStore((s) => s.savedQuestions)
  const subject = useSubjectStore((s) => s.subject)
  const { info: showToast } = useToast()
  const tt = useT(language)

  const goSaved = useCallback(() => {
    const prefix = `${subject.id}:`
    const ids = savedQuestions
      .filter((k) => k.startsWith(prefix))
      .map((k) => Number(k.slice(prefix.length)))
      .filter((n) => Number.isInteger(n) && n > 0)
    if (ids.length === 0) {
      showToast(
        language === 'ru'
          ? 'Нет сохранённых вопросов — используйте 📌 в тесте'
          : "Hali saqlangan savollar yo'q — testda 📌 tugmasini bosing",
      )
      return
    }
    navigate('/test/1', {
      state: { questionIds: ids, mode: 'saved', serverSelector: 'saved', title: tt('saved') },
    })
  }, [savedQuestions, subject.id, language, navigate, tt, showToast])

  const goMode = (m: string, title?: string) => () => {
    navigate('/test/1', { state: { mode: m, title } })
  }

  const openOnboardingPreview = useCallback(() => {
    clearOnboardingDraft()
    window.location.hash = '#/onboarding'
  }, [])

  const items = [
    { icon: BookOpen,      label: tt('topics'),        onClick: () => navigate('/mavzular') },
    { icon: Ticket,        label: tt('tickets'),       onClick: () => navigate('/biletlar') },
    { icon: Swords,        label: tt('duelTitle'),     onClick: () => navigate('/octagon') },
    { icon: HeartCrack,    label: tt('mistakes'),      onClick: () => navigate('/xatolar') },
    { icon: GraduationCap, label: tt('lessons'),       onClick: () => navigate(subject.id === 'rustili' ? '/darslik/rus-tili' : subject.id === 'rusadabiyot' ? '/darslik/rus-adabiyot' : '/darslik') },
    { icon: Clapperboard,  label: language === 'ru' ? 'Курсы' : 'Kurslar', onClick: () => navigate('/kurslar') },
    { icon: Puzzle,        label: language === 'ru' ? 'Геометрия 1:1' : 'Geometriya 1:1', onClick: () => navigate('/brilliant/polygons') },
    { icon: Sparkles,      label: language === 'ru' ? 'Физика 1:1' : 'Fizika 1:1', onClick: () => navigate('/brilliant/physics-of-the-everyday') },
    { icon: BookOpen,      label: language === 'ru' ? 'Brilliant 1:1 (74)' : 'Brilliant 1:1 (74)', onClick: () => navigate('/brilliant') },
    { icon: Clapperboard,  label: tt('mascotStudioTitle'), onClick: () => navigate('/maskotlar') },
    { icon: Blocks,        label: tt('widgetsMvpTitle'), onClick: () => navigate('/widgets-mvp') },
    { icon: Sparkles,      label: language === 'ru' ? 'Онбординг' : 'Onboarding', onClick: openOnboardingPreview },
    { icon: RotateCcw,     label: language === 'ru' ? 'Возврат (RUX)' : 'Qaytish (RUX)', onClick: () => { window.location.hash = '#/rux' } },
    { icon: LibraryBig,    label: tt('library'),       onClick: () => navigate('/kutubxona') },
    { icon: Bookmark,      label: tt('saved'),         onClick: goSaved },
    ...(subject.id === 'yhq'
      ? [
          { icon: CarFront, label: tt('driveMode'),    onClick: () => navigate('/drive') },
          { icon: Signpost, label: tt('roadSigns'),    onClick: () => navigate('/belgilar') },
        ]
      : []),
    { icon: Hash,          label: tt('numeric'),       onClick: goMode('numeric', tt('numeric')) },
    { icon: Radio,         label: tt('liveTitle'),        onClick: () => navigate('/live') },
  ]

  const handleBack = useCallback(() => {
    goBack(navigate)
  }, [navigate])

  return (
    <>
      {/* Tab-root header — chap chevron (orqaga) bilan */}
      <PageHeader
        title={tt('modesTitle')}
        size="lg"
        onBack={handleBack}
        className="mb-4"
      />
      <div className="px-4 pb-8">

      {/* 3-ustunli ixcham rejimlar panjarasi (desktop'da keng 4/5 ustun) */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 lg:grid-cols-4 xl:grid-cols-5 lg:gap-4 xl:gap-5">
        {items.map((it) => (
          <ModeGridCard
            key={it.label}
            icon={it.icon}
            label={it.label}
            onClick={it.onClick}
          />
        ))}
      </div>
    </div>
    </>
  )
}
