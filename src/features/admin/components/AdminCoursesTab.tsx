import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react'
import {
  api,
  type AdminCourseItem,
  type AdminCourseLessonItem,
  type AdminCourseStructure,
  type CourseAccessMode,
  type CourseLessonType,
} from '../../../shared/api'
import { Button } from '../../../shared/components/ui/button'
import { SUBJECT_BASES } from '../../../../shared/subjects'

interface CourseFormState {
  slug: string
  subjectId: string
  titleUz: string
  titleRu: string
  subtitleUz: string
  subtitleRu: string
  coverUrl: string
  instructorName: string
  accessMode: CourseAccessMode
  priceUzs: string
  priceStars: string
  googlePlayProductId: string
  sortOrder: string
}

const EMPTY_COURSE_FORM: CourseFormState = {
  slug: '',
  subjectId: '',
  titleUz: '',
  titleRu: '',
  subtitleUz: '',
  subtitleRu: '',
  coverUrl: '',
  instructorName: '',
  accessMode: 'pro_or_paid',
  priceUzs: '149000',
  priceStars: '0',
  googlePlayProductId: '',
  sortOrder: '0',
}

function courseToForm(c: AdminCourseItem): CourseFormState {
  return {
    slug: c.slug,
    subjectId: c.subjectId ?? '',
    titleUz: c.titleUz,
    titleRu: c.titleRu,
    subtitleUz: c.subtitleUz ?? '',
    subtitleRu: c.subtitleRu ?? '',
    coverUrl: c.coverUrl ?? '',
    instructorName: c.instructorName ?? '',
    accessMode: c.accessMode,
    priceUzs: String(c.priceUzs ?? 0),
    priceStars: String(c.priceStars ?? 0),
    googlePlayProductId: c.googlePlayProductId ?? '',
    sortOrder: String(c.sortOrder ?? 0),
  }
}

export default function AdminCoursesTab({ lang = 'uz' }: { lang?: 'uz' | 'ru' }) {
  const ru = lang === 'ru'
  const structureReqIdRef = useRef(0)

  const [courses, setCourses] = useState<AdminCourseItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Create course form
  const [createForm, setCreateForm] = useState<CourseFormState>(EMPTY_COURSE_FORM)
  const [showExtraCreate, setShowExtraCreate] = useState(false)

  // Edit course inline state
  const [editingCourseId, setEditingCourseId] = useState<number | null>(null)
  const [editCourseForm, setEditCourseForm] = useState<CourseFormState>(EMPTY_COURSE_FORM)

  // Expanded course structure
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [structure, setStructure] = useState<AdminCourseStructure | null>(null)
  const [modTitleUz, setModTitleUz] = useState('')
  const [modTitleRu, setModTitleRu] = useState('')

  // Edit module inline state
  const [editingModId, setEditingModId] = useState<number | null>(null)
  const [editModTitleUz, setEditModTitleUz] = useState('')
  const [editModTitleRu, setEditModTitleRu] = useState('')

  // Add / Edit lesson inline state
  const [lessonModId, setLessonModId] = useState<number | null>(null)
  const [editingLessonId, setEditingLessonId] = useState<number | null>(null)
  const [lessonTitleUz, setLessonTitleUz] = useState('')
  const [lessonTitleRu, setLessonTitleRu] = useState('')
  const [lessonType, setLessonType] = useState<CourseLessonType>('video')
  const [videoProvider, setVideoProvider] = useState<'bunny' | 'youtube'>('bunny')
  const [durationSec, setDurationSec] = useState('')
  const [videoProviderId, setVideoProviderId] = useState('')
  const [interactiveRef, setInteractiveRef] = useState('')
  const [quizTopicId, setQuizTopicId] = useState('')
  const [liveRoomId, setLiveRoomId] = useState('')
  const [isFreePreview, setIsFreePreview] = useState(false)

  // Manual student grant state (per expanded course)
  const [grantOpenId, setGrantOpenId] = useState<number | null>(null)
  const [grantUserId, setGrantUserId] = useState('')
  const [grantDays, setGrantDays] = useState('')

  const loadList = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setCourses(await api.adminListCourses())
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка загрузки курсов' : 'Kurslarni yuklashda xatolik'))
    } finally {
      setLoading(false)
    }
  }, [ru])

  const loadStructure = useCallback(async (id: number) => {
    const reqId = ++structureReqIdRef.current
    try {
      const data = await api.adminGetCourseStructure(id)
      if (reqId !== structureReqIdRef.current) return
      setStructure(data)
    } catch (err) {
      if (reqId !== structureReqIdRef.current) return
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка загрузки структуры' : 'Tuzilmani yuklashda xatolik'))
    }
  }, [ru])

  useEffect(() => {
    void loadList()
  }, [loadList])

  const resetLessonForm = () => {
    setLessonTitleUz('')
    setLessonTitleRu('')
    setLessonType('video')
    setVideoProvider('bunny')
    setDurationSec('')
    setVideoProviderId('')
    setInteractiveRef('')
    setQuizTopicId('')
    setLiveRoomId('')
    setIsFreePreview(false)
    setLessonModId(null)
    setEditingLessonId(null)
  }

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!createForm.slug.trim() || !createForm.titleUz.trim() || !createForm.titleRu.trim()) return
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      await api.adminCreateCourse({
        slug: createForm.slug.trim().toLowerCase(),
        subjectId: createForm.subjectId || null,
        titleUz: createForm.titleUz.trim(),
        titleRu: createForm.titleRu.trim(),
        subtitleUz: createForm.subtitleUz.trim(),
        subtitleRu: createForm.subtitleRu.trim(),
        coverUrl: createForm.coverUrl.trim() || null,
        instructorName: createForm.instructorName.trim(),
        accessMode: createForm.accessMode,
        priceUzs: Math.max(0, parseInt(createForm.priceUzs, 10) || 0),
        priceStars: Math.max(0, parseInt(createForm.priceStars, 10) || 0),
        googlePlayProductId: createForm.googlePlayProductId.trim() || null,
        sortOrder: Math.max(0, parseInt(createForm.sortOrder, 10) || 0),
        status: 'draft',
      })
      setCreateForm(EMPTY_COURSE_FORM)
      setShowExtraCreate(false)
      await loadList()
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка создания курса' : 'Kurs yaratishda xatolik'))
    } finally {
      setBusy(false)
    }
  }

  const startEditCourse = (c: AdminCourseItem) => {
    if (editingCourseId === c.id) {
      setEditingCourseId(null)
      return
    }
    setEditingCourseId(c.id)
    setEditCourseForm(courseToForm(c))
  }

  const handleSaveCourseEdit = async (courseId: number) => {
    if (!editCourseForm.slug.trim() || !editCourseForm.titleUz.trim() || !editCourseForm.titleRu.trim()) return
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      await api.adminUpdateCourse(courseId, {
        slug: editCourseForm.slug.trim().toLowerCase(),
        subjectId: editCourseForm.subjectId || null,
        titleUz: editCourseForm.titleUz.trim(),
        titleRu: editCourseForm.titleRu.trim(),
        subtitleUz: editCourseForm.subtitleUz.trim(),
        subtitleRu: editCourseForm.subtitleRu.trim(),
        coverUrl: editCourseForm.coverUrl.trim() || null,
        instructorName: editCourseForm.instructorName.trim(),
        accessMode: editCourseForm.accessMode,
        priceUzs: Math.max(0, parseInt(editCourseForm.priceUzs, 10) || 0),
        priceStars: Math.max(0, parseInt(editCourseForm.priceStars, 10) || 0),
        googlePlayProductId: editCourseForm.googlePlayProductId.trim() || null,
        sortOrder: Math.max(0, parseInt(editCourseForm.sortOrder, 10) || 0),
      })
      setEditingCourseId(null)
      await loadList()
      if (expandedId === courseId) await loadStructure(courseId)
      setNotice(ru ? 'Курс обновлён' : 'Kurs yangilandi')
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка сохранения курса' : 'Kursni saqlashda xatolik'))
    } finally {
      setBusy(false)
    }
  }

  const handleToggleStatus = async (c: AdminCourseItem) => {
    setError(null)
    setNotice(null)
    try {
      const next = c.status === 'published' ? 'draft' : 'published'
      await api.adminUpdateCourse(c.id, { status: next })
      await loadList()
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка смены статуса' : 'Holatni o‘zgartirishda xatolik'))
    }
  }

  const handleDeleteCourse = async (c: AdminCourseItem) => {
    const msg = ru
      ? `Удалить курс «${c.titleRu}» и все его уроки?`
      : `«${c.titleUz}» kursi va uning barcha darslarini o‘chirasizmi?`
    if (typeof window !== 'undefined' && !window.confirm(msg)) return
    setError(null)
    setNotice(null)
    try {
      await api.adminDeleteCourse(c.id)
      if (expandedId === c.id) {
        setExpandedId(null)
        setStructure(null)
      }
      if (editingCourseId === c.id) setEditingCourseId(null)
      await loadList()
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка удаления' : 'O‘chirishda xatolik'))
    }
  }

  const toggleExpand = (id: number) => {
    if (expandedId === id) {
      structureReqIdRef.current++
      setExpandedId(null)
      setStructure(null)
      return
    }
    setExpandedId(id)
    setStructure(null)
    resetLessonForm()
    setEditingModId(null)
    void loadStructure(id)
  }

  const handleGrantAccess = async (courseId: number) => {
    const uid = grantUserId.trim()
    if (!uid) return
    setError(null)
    setNotice(null)
    const parsedDays = grantDays.trim() ? parseInt(grantDays, 10) : null
    if (grantDays.trim() && (!parsedDays || parsedDays <= 0)) {
      setError(ru ? 'Укажите корректное число дней' : 'Kunlar sonini to‘g‘ri kiriting')
      return
    }
    try {
      await api.adminGrantCourseAccess(courseId, { userId: uid, days: parsedDays })
      setGrantUserId('')
      setGrantDays('')
      setGrantOpenId(null)
      setNotice(
        ru
          ? `Доступ к курсу выдан пользователю ${uid}`
          : `${uid} foydalanuvchisiga kurs ochildi`,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка выдачи доступа' : 'Kurs ochishda xatolik'))
    }
  }

  const handleAddModule = async (courseId: number) => {
    if (!modTitleUz.trim() || !modTitleRu.trim()) return
    setError(null)
    try {
      const nextSort = (structure?.modules.length ?? 0) * 10
      await api.adminCreateCourseModule(courseId, {
        titleUz: modTitleUz.trim(),
        titleRu: modTitleRu.trim(),
        sortOrder: nextSort,
      })
      setModTitleUz('')
      setModTitleRu('')
      await loadStructure(courseId)
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка добавления модуля' : 'Modul qo‘shishda xatolik'))
    }
  }

  const handleSaveModuleEdit = async (moduleId: number, courseId: number) => {
    if (!editModTitleUz.trim() || !editModTitleRu.trim()) return
    setError(null)
    try {
      await api.adminUpdateCourseModule(moduleId, {
        titleUz: editModTitleUz.trim(),
        titleRu: editModTitleRu.trim(),
      })
      setEditingModId(null)
      await loadStructure(courseId)
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка обновления модуля' : 'Modulni yangilashda xatolik'))
    }
  }

  const handleMoveModule = async (courseId: number, index: number, dir: -1 | 1) => {
    if (!structure) return
    const mods = [...structure.modules]
    const targetIdx = index + dir
    if (targetIdx < 0 || targetIdx >= mods.length) return
    const tmp = mods[index]!
    mods[index] = mods[targetIdx]!
    mods[targetIdx] = tmp
    setError(null)
    try {
      await Promise.all(
        mods.map((m, i) => api.adminUpdateCourseModule(m.id, { sortOrder: i * 10 })),
      )
      await loadStructure(courseId)
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка сортировки модулей' : 'Modul tartibini o‘zgartirishda xatolik'))
    }
  }

  const handleDeleteModule = async (moduleId: number, courseId: number) => {
    setError(null)
    try {
      await api.adminDeleteCourseModule(moduleId)
      await loadStructure(courseId)
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка удаления модуля' : 'Modulni o‘chirishda xatolik'))
    }
  }

  const startEditLesson = (modId: number, l: AdminCourseLessonItem) => {
    if (editingLessonId === l.id) {
      resetLessonForm()
      return
    }
    setLessonModId(modId)
    setEditingLessonId(l.id)
    setLessonTitleUz(l.titleUz)
    setLessonTitleRu(l.titleRu)
    setLessonType(l.lessonType)
    setVideoProvider(l.videoProvider === 'youtube' ? 'youtube' : 'bunny')
    setDurationSec(l.durationSec > 0 ? String(l.durationSec) : '')
    setVideoProviderId(l.videoProviderId ?? '')
    setInteractiveRef(l.interactiveRef ?? '')
    setQuizTopicId(l.quizTopicId ? String(l.quizTopicId) : '')
    setLiveRoomId(l.liveRoomId ? String(l.liveRoomId) : '')
    setIsFreePreview(l.isFreePreview)
  }

  const handleMoveLesson = async (
    courseId: number,
    lessons: AdminCourseLessonItem[],
    index: number,
    dir: -1 | 1,
  ) => {
    const next = [...lessons]
    const targetIdx = index + dir
    if (targetIdx < 0 || targetIdx >= next.length) return
    const tmp = next[index]!
    next[index] = next[targetIdx]!
    next[targetIdx] = tmp
    setError(null)
    try {
      await Promise.all(
        next.map((l, i) => api.adminUpdateCourseLesson(l.id, { sortOrder: i * 10 })),
      )
      await loadStructure(courseId)
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка сортировки уроков' : 'Dars tartibini o‘zgartirishda xatolik'))
    }
  }

  const handleDeleteLesson = async (lessonId: number, courseId: number) => {
    setError(null)
    try {
      await api.adminDeleteCourseLesson(lessonId)
      if (editingLessonId === lessonId) resetLessonForm()
      await loadStructure(courseId)
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка удаления урока' : 'Darsni o‘chirishda xatolik'))
    }
  }

  const handleSaveLesson = async (moduleId: number, courseId: number, existingCount: number) => {
    setError(null)
    const parsedDuration = Math.max(0, parseInt(durationSec, 10) || 0)
    try {
      if (!editingLessonId && lessonType === 'live_replay') {
        const roomId = parseInt(liveRoomId, 10)
        if (!Number.isInteger(roomId) || roomId <= 0) {
          setError(ru ? 'Укажите корректный ID live-комнаты' : 'To‘g‘ri live xona ID kiriting')
          return
        }
        await api.adminAttachLiveReplay(moduleId, {
          liveRoomId: roomId,
          titleUz: lessonTitleUz.trim() || undefined,
          titleRu: lessonTitleRu.trim() || undefined,
          isFreePreview,
          durationSec: parsedDuration,
          sortOrder: existingCount * 10,
        })
      } else {
        if (!lessonTitleUz.trim() || !lessonTitleRu.trim()) return
        const parsedQuizId = quizTopicId.trim() ? parseInt(quizTopicId, 10) : null
        if (lessonType === 'quiz' && (!parsedQuizId || parsedQuizId <= 0)) {
          setError(ru ? 'Укажите ID темы теста' : 'Test mavzu ID kiriting')
          return
        }
        if (lessonType === 'interactive' && !interactiveRef.trim()) {
          setError(ru ? 'Укажите путь интерактивного урока' : 'Interaktiv dars yo‘lini kiriting')
          return
        }
        const trimmedVideoId = videoProviderId.trim()
        const resolvedVideoProvider =
          /youtu\.be|youtube\.com/i.test(trimmedVideoId) ? 'youtube' : videoProvider
        const payload = {
          titleUz: lessonTitleUz.trim(),
          titleRu: lessonTitleRu.trim(),
          lessonType,
          isFreePreview,
          durationSec: parsedDuration,
          videoProvider:
            lessonType === 'video'
              ? (trimmedVideoId ? resolvedVideoProvider : null)
              : lessonType === 'live_replay'
                ? ('r2' as const)
                : null,
          videoProviderId:
            lessonType === 'video' || lessonType === 'live_replay'
              ? (trimmedVideoId || null)
              : null,
          interactiveRef: lessonType === 'interactive' ? interactiveRef.trim() : null,
          quizTopicId: lessonType === 'quiz' ? parsedQuizId : null,
        }

        if (editingLessonId) {
          await api.adminUpdateCourseLesson(editingLessonId, payload)
        } else {
          await api.adminCreateCourseLesson(moduleId, {
            ...payload,
            sortOrder: existingCount * 10,
          })
        }
      }
      resetLessonForm()
      await loadStructure(courseId)
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка сохранения урока' : 'Darsni saqlashda xatolik'))
    }
  }

  const inputCls =
    'h-10 w-full rounded-xl bg-psurface px-3 text-sm text-pfg outline-none placeholder:text-pmuted focus:ring-2 focus:ring-pprimary'

  const renderCourseFields = (
    form: CourseFormState,
    setForm: React.Dispatch<React.SetStateAction<CourseFormState>>,
    showExtras: boolean,
  ) => (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      <input
        value={form.slug}
        onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
        placeholder="slug (masalan: yhq-video)"
        className={inputCls}
        required
      />
      <select
        value={form.subjectId}
        onChange={(e) => setForm((f) => ({ ...f, subjectId: e.target.value }))}
        className={inputCls}
      >
        <option value="">{ru ? 'Общий (без предмета)' : 'Umumiy (fansiz)'}</option>
        {SUBJECT_BASES.map((s) => (
          <option key={s.id} value={s.id}>{ru ? s.nameRu : s.name}</option>
        ))}
      </select>
      <input
        value={form.titleUz}
        onChange={(e) => setForm((f) => ({ ...f, titleUz: e.target.value }))}
        placeholder="Nomi (UZ)"
        className={inputCls}
        required
      />
      <input
        value={form.titleRu}
        onChange={(e) => setForm((f) => ({ ...f, titleRu: e.target.value }))}
        placeholder="Название (RU)"
        className={inputCls}
        required
      />
      <select
        value={form.accessMode}
        onChange={(e) => setForm((f) => ({ ...f, accessMode: e.target.value as CourseAccessMode }))}
        className={inputCls}
      >
        <option value="free">{ru ? 'Бесплатно (free)' : 'Bepul (free)'}</option>
        <option value="pro">{ru ? 'Только Pro (pro)' : 'Faqat Pro (pro)'}</option>
        <option value="paid">{ru ? 'Только платный (paid)' : 'Faqat pullik (paid)'}</option>
        <option value="pro_or_paid">{ru ? 'Pro или отдельно (pro_or_paid)' : 'Pro yoki alohida (pro_or_paid)'}</option>
      </select>
      <input
        value={form.priceUzs}
        onChange={(e) => setForm((f) => ({ ...f, priceUzs: e.target.value }))}
        type="number"
        min={0}
        placeholder={ru ? 'Цена (UZS)' : 'Narxi (UZS)'}
        className={inputCls}
      />
      <input
        value={form.instructorName}
        onChange={(e) => setForm((f) => ({ ...f, instructorName: e.target.value }))}
        placeholder={ru ? 'Преподаватель' : 'Ustoz ismi'}
        className={`${inputCls} sm:col-span-2`}
      />
      {showExtras && (
        <>
          <input
            value={form.subtitleUz}
            onChange={(e) => setForm((f) => ({ ...f, subtitleUz: e.target.value }))}
            placeholder={ru ? 'Описание (UZ)' : 'Qisqa tavsif (UZ)'}
            className={inputCls}
          />
          <input
            value={form.subtitleRu}
            onChange={(e) => setForm((f) => ({ ...f, subtitleRu: e.target.value }))}
            placeholder={ru ? 'Описание (RU)' : 'Краткое описание (RU)'}
            className={inputCls}
          />
          <input
            value={form.coverUrl}
            onChange={(e) => setForm((f) => ({ ...f, coverUrl: e.target.value }))}
            placeholder={ru ? 'URL обложки (coverUrl)' : 'Muqova rasm URL (coverUrl)'}
            className={`${inputCls} sm:col-span-2`}
          />
          <input
            value={form.priceStars}
            onChange={(e) => setForm((f) => ({ ...f, priceStars: e.target.value }))}
            type="number"
            min={0}
            placeholder="Telegram Stars (masalan: 250)"
            className={inputCls}
          />
          <input
            value={form.googlePlayProductId}
            onChange={(e) => setForm((f) => ({ ...f, googlePlayProductId: e.target.value }))}
            placeholder="Google Play SKU (inapp)"
            className={inputCls}
          />
          <input
            value={form.sortOrder}
            onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
            type="number"
            min={0}
            placeholder={ru ? 'Порядок сортировки (0..)' : 'Tartib raqami (sortOrder)'}
            className={inputCls}
          />
        </>
      )}
    </div>
  )

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="rounded-xl bg-[rgb(var(--p-danger-rgb)/0.12)] px-3.5 py-2.5 text-xs font-semibold text-pdanger">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-xl bg-[rgb(var(--p-success-rgb)/0.15)] px-3.5 py-2.5 text-xs font-semibold text-psuccess">
          {notice}
        </p>
      )}

      {/* Yangi kurs yaratish */}
      <form onSubmit={(e) => void handleCreateCourse(e)} className="rounded-2xl bg-pcard p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-pfg">
            {ru ? 'Добавить новый курс' : 'Yangi kurs qo‘shish'}
          </h3>
          <button
            type="button"
            onClick={() => setShowExtraCreate((v) => !v)}
            className="text-xs font-semibold text-pprimary"
          >
            {showExtraCreate
              ? (ru ? 'Скрыть доп. поля' : 'Qo‘shimcha maydonlarni yopish')
              : (ru ? '+ Обложка, Stars, SKU' : '+ Muqova, Stars, SKU')}
          </button>
        </div>
        {renderCourseFields(createForm, setCreateForm, showExtraCreate)}
        <Button type="submit" variant="primary" size="default" block loading={busy}>
          <Plus size={16} />
          {ru ? 'Создать курс (Draft)' : 'Kurs yaratish (Draft)'}
        </Button>
      </form>

      {/* Mavjud kurslar ro'yxati */}
      {loading ? (
        <div className="h-28 animate-pulse rounded-2xl bg-psurface" />
      ) : courses.length === 0 ? (
        <div className="rounded-2xl bg-pcard p-6 text-center text-sm text-pmuted">
          {ru ? 'Курсов пока нет. Добавьте первый курс выше.' : 'Hozircha kurslar yo‘q. Yuqoridan birinchi kursni qo‘shing.'}
        </div>
      ) : (
        <div className="space-y-3">
          {courses.map((c) => {
            const isOpen = expandedId === c.id
            const isEditingCourse = editingCourseId === c.id
            const isGrantOpen = grantOpenId === c.id
            return (
              <div key={c.id} className="rounded-2xl bg-pcard p-4">
                <div className="flex items-start justify-between gap-2">
                  <button type="button" onClick={() => toggleExpand(c.id)} className="min-w-0 flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold text-pfg">{ru ? c.titleRu : c.titleUz}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          c.status === 'published' ? 'bg-[rgb(var(--p-success-rgb)/0.15)] text-psuccess' : 'bg-psurface text-pmuted'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-pmuted">
                      /{c.slug} · {c.accessMode} · {c.priceUzs.toLocaleString('uz-UZ')} {ru ? 'сум' : 'so‘m'}
                      {c.priceStars > 0 ? ` · ${c.priceStars} ⭐` : ''}
                    </p>
                  </button>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setGrantOpenId(isGrantOpen ? null : c.id)}
                      title={ru ? 'Выдать доступ ученику' : 'Talabaga kurs ochish'}
                      className="grid size-8 place-items-center rounded-lg bg-psurface text-pprimary hover:bg-pline"
                    >
                      <UserPlus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditCourse(c)}
                      title={ru ? 'Редактировать курс' : 'Kursni tahrirlash'}
                      className="grid size-8 place-items-center rounded-lg bg-psurface text-pfg hover:bg-pline"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(c)}
                      title={c.status === 'published' ? (ru ? 'В черновик' : 'Draft qilish') : (ru ? 'Опубликовать' : 'Nashr qilish')}
                      className="grid size-8 place-items-center rounded-lg bg-psurface text-pfg hover:bg-pline"
                    >
                      {c.status === 'published' ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteCourse(c)}
                      title={ru ? 'Удалить' : 'O‘chirish'}
                      className="grid size-8 place-items-center rounded-lg bg-psurface text-pdanger hover:bg-[rgb(var(--p-danger-rgb)/0.15)]"
                    >
                      <Trash2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleExpand(c.id)}
                      className="grid size-8 place-items-center rounded-lg bg-psurface text-pmuted"
                    >
                      {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  </div>
                </div>

                {/* Talabaga qo'lda kurs ochish (offline to'lov / hamkor ustoz o'quvchisi) */}
                {isGrantOpen && (
                  <div className="mt-3 space-y-2 rounded-xl bg-psurface p-3">
                    <p className="text-xs font-bold text-pfg">
                      {ru ? 'Выдать доступ к курсу' : 'Foydalanuvchiga kursni ochish'}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        value={grantUserId}
                        onChange={(e) => setGrantUserId(e.target.value)}
                        placeholder={ru ? 'ID пользователя (Telegram ID или p_...)' : 'User ID (Telegram ID yoki p_...)'}
                        className="h-9 w-full rounded-lg bg-pcard px-3 text-xs text-pfg outline-none placeholder:text-pmuted focus:ring-2 focus:ring-pprimary"
                      />
                      <input
                        value={grantDays}
                        onChange={(e) => setGrantDays(e.target.value)}
                        type="number"
                        min={1}
                        placeholder={ru ? 'Срок в днях (пусто = навсегда)' : 'Muddat kunda (bo‘sh = umrbod)'}
                        className="h-9 w-full rounded-lg bg-pcard px-3 text-xs text-pfg outline-none placeholder:text-pmuted focus:ring-2 focus:ring-pprimary"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button variant="primary" size="sm" onClick={() => void handleGrantAccess(c.id)}>
                        {ru ? 'Открыть доступ' : 'Kursni ochish'}
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => setGrantOpenId(null)}>
                        {ru ? 'Отмена' : 'Bekor qilish'}
                      </Button>
                    </div>
                  </div>
                )}

                {/* Kurs tahrirlash formasi */}
                {isEditingCourse && (
                  <div className="mt-3 space-y-3 border-t border-pline pt-3">
                    <p className="text-xs font-bold text-pfg">
                      {ru ? 'Редактирование курса' : 'Kurs ma’lumotlarini tahrirlash'}
                    </p>
                    {renderCourseFields(editCourseForm, setEditCourseForm, true)}
                    <div className="flex gap-2">
                      <Button variant="primary" size="sm" loading={busy} onClick={() => void handleSaveCourseEdit(c.id)}>
                        {ru ? 'Сохранить изменения' : 'O‘zgarishlarni saqlash'}
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => setEditingCourseId(null)} disabled={busy}>
                        {ru ? 'Отмена' : 'Bekor qilish'}
                      </Button>
                    </div>
                  </div>
                )}

                {isOpen && structure && structure.id === c.id && (
                  <div className="mt-4 space-y-3 border-t border-pline pt-3">
                    {structure.modules.map((m, mIdx) => (
                      <div key={m.id} className="rounded-xl bg-psurface p-3 space-y-2">
                        {editingModId === m.id ? (
                          <div className="space-y-2">
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <input
                                value={editModTitleUz}
                                onChange={(e) => setEditModTitleUz(e.target.value)}
                                placeholder="Modul nomi (UZ)"
                                className="h-9 w-full rounded-lg bg-pcard px-3 text-xs text-pfg outline-none"
                              />
                              <input
                                value={editModTitleRu}
                                onChange={(e) => setEditModTitleRu(e.target.value)}
                                placeholder="Название модуля (RU)"
                                className="h-9 w-full rounded-lg bg-pcard px-3 text-xs text-pfg outline-none"
                              />
                            </div>
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleSaveModuleEdit(m.id, c.id)}
                                className="inline-flex items-center gap-1 rounded-lg bg-pprimary px-2.5 py-1 text-[11px] font-semibold text-ponprimary"
                              >
                                <Check size={12} /> {ru ? 'Сохранить' : 'Saqlash'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingModId(null)}
                                className="inline-flex items-center gap-1 rounded-lg bg-pcard px-2.5 py-1 text-[11px] font-semibold text-pmuted"
                              >
                                <X size={12} /> {ru ? 'Отмена' : 'Bekor'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-bold text-pfg">{ru ? m.titleRu : m.titleUz}</span>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                disabled={mIdx === 0}
                                onClick={() => void handleMoveModule(c.id, mIdx, -1)}
                                title={ru ? 'Выше' : 'Yuqoriga'}
                                className="grid size-7 place-items-center rounded-lg bg-pcard text-pmuted disabled:opacity-35"
                              >
                                <ArrowUp size={12} />
                              </button>
                              <button
                                type="button"
                                disabled={mIdx === structure.modules.length - 1}
                                onClick={() => void handleMoveModule(c.id, mIdx, 1)}
                                title={ru ? 'Ниже' : 'Pastga'}
                                className="grid size-7 place-items-center rounded-lg bg-pcard text-pmuted disabled:opacity-35"
                              >
                                <ArrowDown size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingModId(m.id)
                                  setEditModTitleUz(m.titleUz)
                                  setEditModTitleRu(m.titleRu)
                                }}
                                title={ru ? 'Редактировать модуль' : 'Modulni tahrirlash'}
                                className="grid size-7 place-items-center rounded-lg bg-pcard text-pfg"
                              >
                                <Pencil size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (lessonModId === m.id && !editingLessonId) {
                                    resetLessonForm()
                                  } else {
                                    resetLessonForm()
                                    setLessonModId(m.id)
                                  }
                                }}
                                className="rounded-lg bg-pcard px-2 py-1 text-[11px] font-semibold text-pprimary"
                              >
                                {ru ? '+ Урок' : '+ Dars'}
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteModule(m.id, c.id)}
                                className="grid size-7 place-items-center rounded-lg bg-pcard text-pdanger"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        )}

                        {m.lessons.map((l, lIdx) => (
                          <div key={l.id} className="flex items-center justify-between gap-2 rounded-lg bg-pcard px-2.5 py-2 text-xs">
                            <span className="min-w-0 flex-1 truncate text-pfg">
                              [{l.lessonType}] {ru ? l.titleRu : l.titleUz}
                              {l.durationSec > 0 ? ` · ${Math.max(1, Math.round(l.durationSec / 60))}m` : ''}
                              {l.isFreePreview ? (ru ? ' · Бесплатно' : ' · Bepul') : ''}
                            </span>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                disabled={lIdx === 0}
                                onClick={() => void handleMoveLesson(c.id, m.lessons, lIdx, -1)}
                                title={ru ? 'Выше' : 'Yuqoriga'}
                                className="grid size-6 place-items-center rounded text-pmuted disabled:opacity-35"
                              >
                                <ArrowUp size={12} />
                              </button>
                              <button
                                type="button"
                                disabled={lIdx === m.lessons.length - 1}
                                onClick={() => void handleMoveLesson(c.id, m.lessons, lIdx, 1)}
                                title={ru ? 'Ниже' : 'Pastga'}
                                className="grid size-6 place-items-center rounded text-pmuted disabled:opacity-35"
                              >
                                <ArrowDown size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={() => startEditLesson(m.id, l)}
                                title={ru ? 'Редактировать урок' : 'Darsni tahrirlash'}
                                className="grid size-6 place-items-center rounded text-pfg"
                              >
                                <Pencil size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteLesson(l.id, c.id)}
                                title={ru ? 'Удалить урок' : 'Darsni o‘chirish'}
                                className="grid size-6 place-items-center rounded text-pdanger"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        ))}

                        {lessonModId === m.id && (
                          <div className="space-y-2 rounded-xl bg-pcard p-3">
                            <p className="text-xs font-bold text-pfg">
                              {editingLessonId
                                ? (ru ? 'Редактирование урока' : 'Darsni tahrirlash')
                                : (ru ? 'Новый урок' : 'Yangi dars qo‘shish')}
                            </p>
                            <select value={lessonType} onChange={(e) => setLessonType(e.target.value as CourseLessonType)} className={inputCls}>
                              <option value="video">{ru ? 'Видео (Bunny HLS)' : 'Video (Bunny HLS)'}</option>
                              <option value="interactive">{ru ? 'Интерактивный урок' : 'Interaktiv dars'}</option>
                              <option value="quiz">{ru ? 'Тест / Quiz' : 'Test / Quiz'}</option>
                              <option value="live_replay">{ru ? 'Запись Live (LiveKit)' : 'Live Replay (LiveKit)'}</option>
                            </select>
                            <input
                              value={lessonTitleUz}
                              onChange={(e) => setLessonTitleUz(e.target.value)}
                              placeholder={!editingLessonId && lessonType === 'live_replay' ? 'Dars nomi (UZ, ixtiyoriy)' : 'Dars nomi (UZ)'}
                              className={inputCls}
                            />
                            <input
                              value={lessonTitleRu}
                              onChange={(e) => setLessonTitleRu(e.target.value)}
                              placeholder={!editingLessonId && lessonType === 'live_replay' ? 'Название (RU, опционально)' : 'Название урока (RU)'}
                              className={inputCls}
                            />
                            <input
                              value={durationSec}
                              onChange={(e) => setDurationSec(e.target.value)}
                              type="number"
                              min={0}
                              placeholder={ru ? 'Длительность в секундах (напр. 420)' : 'Davomiyligi soniyada (masalan: 420)'}
                              className={inputCls}
                            />
                            {lessonType === 'video' && (
                              <>
                                <select
                                  value={videoProvider}
                                  onChange={(e) => setVideoProvider(e.target.value as 'bunny' | 'youtube')}
                                  className={inputCls}
                                >
                                  <option value="bunny">Bunny Stream (Protected HLS)</option>
                                  <option value="youtube">YouTube (URL / Unlisted ID)</option>
                                </select>
                                <input
                                  value={videoProviderId}
                                  onChange={(e) => setVideoProviderId(e.target.value)}
                                  placeholder={videoProvider === 'youtube' ? 'https://youtu.be/zsCGS-Yzjnw yoki ID' : 'Bunny Video GUID'}
                                  className={inputCls}
                                />
                              </>
                            )}
                            {lessonType === 'interactive' && (
                              <input value={interactiveRef} onChange={(e) => setInteractiveRef(e.target.value)} placeholder="/darslik/rus-tili" className={inputCls} />
                            )}
                            {lessonType === 'quiz' && (
                              <input value={quizTopicId} onChange={(e) => setQuizTopicId(e.target.value)} type="number" min={1} placeholder={ru ? 'ID темы теста' : 'Test mavzu ID'} className={inputCls} />
                            )}
                            {lessonType === 'live_replay' && !editingLessonId && (
                              <input value={liveRoomId} onChange={(e) => setLiveRoomId(e.target.value)} type="number" min={1} placeholder={ru ? 'ID live-комнаты' : 'Live xona ID'} className={inputCls} />
                            )}
                            {lessonType === 'live_replay' && editingLessonId && (
                              <input value={videoProviderId} onChange={(e) => setVideoProviderId(e.target.value)} placeholder="R2 Key (live-recordings/...)" className={inputCls} />
                            )}
                            <label className="flex items-center gap-2 text-xs text-pmuted">
                              <input type="checkbox" checked={isFreePreview} onChange={(e) => setIsFreePreview(e.target.checked)} />
                              {ru ? 'Бесплатный preview-урок' : 'Bepul preview dars'}
                            </label>
                            <div className="flex gap-2">
                              <Button variant="primary" size="sm" block onClick={() => void handleSaveLesson(m.id, c.id, m.lessons.length)}>
                                {editingLessonId
                                  ? (ru ? 'Обновить урок' : 'Darsni yangilash')
                                  : (ru ? 'Сохранить урок' : 'Darsni saqlash')}
                              </Button>
                              <Button variant="secondary" size="sm" onClick={resetLessonForm}>
                                {ru ? 'Отмена' : 'Bekor'}
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input value={modTitleUz} onChange={(e) => setModTitleUz(e.target.value)} placeholder={ru ? 'Новый модуль (UZ)' : 'Yangi modul (UZ)'} className={inputCls} />
                      <input value={modTitleRu} onChange={(e) => setModTitleRu(e.target.value)} placeholder={ru ? 'Новый модуль (RU)' : 'Новый модуль (RU)'} className={inputCls} />
                    </div>
                    <Button variant="secondary" size="sm" block onClick={() => void handleAddModule(c.id)}>
                      <Plus size={14} />
                      {ru ? 'Добавить модуль' : 'Modul qo‘shish'}
                    </Button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
