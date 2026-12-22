import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Eye, EyeOff, Plus, Trash2 } from 'lucide-react'
import {
  api,
  type AdminCourseItem,
  type AdminCourseStructure,
  type CourseAccessMode,
  type CourseLessonType,
} from '../../../shared/api'
import { Button } from '../../../shared/components/ui/button'
import { SUBJECT_BASES } from '../../../../shared/subjects'

export default function AdminCoursesTab({ lang = 'uz' }: { lang?: 'uz' | 'ru' }) {
  const ru = lang === 'ru'
  const structureReqIdRef = useRef(0)

  const [courses, setCourses] = useState<AdminCourseItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Create course form
  const [slug, setSlug] = useState('')
  const [titleUz, setTitleUz] = useState('')
  const [titleRu, setTitleRu] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [instructorName, setInstructorName] = useState('')
  const [accessMode, setAccessMode] = useState<CourseAccessMode>('pro_or_paid')
  const [priceUzs, setPriceUzs] = useState('149000')

  // Expanded course structure
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [structure, setStructure] = useState<AdminCourseStructure | null>(null)
  const [modTitleUz, setModTitleUz] = useState('')
  const [modTitleRu, setModTitleRu] = useState('')

  // Add lesson inline state
  const [lessonModId, setLessonModId] = useState<number | null>(null)
  const [lessonTitleUz, setLessonTitleUz] = useState('')
  const [lessonTitleRu, setLessonTitleRu] = useState('')
  const [lessonType, setLessonType] = useState<CourseLessonType>('video')
  const [videoProviderId, setVideoProviderId] = useState('')
  const [interactiveRef, setInteractiveRef] = useState('')
  const [quizTopicId, setQuizTopicId] = useState('')
  const [liveRoomId, setLiveRoomId] = useState('')
  const [isFreePreview, setIsFreePreview] = useState(false)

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

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!slug.trim() || !titleUz.trim() || !titleRu.trim()) return
    setBusy(true)
    setError(null)
    try {
      await api.adminCreateCourse({
        slug: slug.trim().toLowerCase(),
        subjectId: subjectId || null,
        titleUz: titleUz.trim(),
        titleRu: titleRu.trim(),
        instructorName: instructorName.trim(),
        accessMode,
        priceUzs: Math.max(0, parseInt(priceUzs, 10) || 0),
        status: 'draft',
      })
      setSlug('')
      setTitleUz('')
      setTitleRu('')
      setInstructorName('')
      await loadList()
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка создания курса' : 'Kurs yaratishda xatolik'))
    } finally {
      setBusy(false)
    }
  }

  const handleToggleStatus = async (c: AdminCourseItem) => {
    setError(null)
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
    try {
      await api.adminDeleteCourse(c.id)
      if (expandedId === c.id) {
        setExpandedId(null)
        setStructure(null)
      }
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
    void loadStructure(id)
  }

  const handleAddModule = async (courseId: number) => {
    if (!modTitleUz.trim() || !modTitleRu.trim()) return
    setError(null)
    try {
      await api.adminCreateCourseModule(courseId, {
        titleUz: modTitleUz.trim(),
        titleRu: modTitleRu.trim(),
      })
      setModTitleUz('')
      setModTitleRu('')
      await loadStructure(courseId)
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка добавления модуля' : 'Modul qo‘shishda xatolik'))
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

  const handleDeleteLesson = async (lessonId: number, courseId: number) => {
    setError(null)
    try {
      await api.adminDeleteCourseLesson(lessonId)
      await loadStructure(courseId)
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка удаления урока' : 'Darsni o‘chirishda xatolik'))
    }
  }

  const handleAddLesson = async (moduleId: number, courseId: number) => {
    setError(null)
    try {
      if (lessonType === 'live_replay') {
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
        await api.adminCreateCourseLesson(moduleId, {
          titleUz: lessonTitleUz.trim(),
          titleRu: lessonTitleRu.trim(),
          lessonType,
          isFreePreview,
          videoProvider: lessonType === 'video' && videoProviderId.trim() ? 'bunny' : null,
          videoProviderId: lessonType === 'video' && videoProviderId.trim() ? videoProviderId.trim() : null,
          interactiveRef: lessonType === 'interactive' ? interactiveRef.trim() : null,
          quizTopicId: lessonType === 'quiz' ? parsedQuizId : null,
        })
      }
      setLessonTitleUz('')
      setLessonTitleRu('')
      setVideoProviderId('')
      setInteractiveRef('')
      setQuizTopicId('')
      setLiveRoomId('')
      setIsFreePreview(false)
      setLessonModId(null)
      await loadStructure(courseId)
    } catch (err) {
      setError(err instanceof Error ? err.message : (ru ? 'Ошибка добавления урока' : 'Dars qo‘shishda xatolik'))
    }
  }

  const inputCls =
    'h-10 w-full rounded-xl bg-psurface px-3 text-sm text-pfg outline-none placeholder:text-pmuted focus:ring-2 focus:ring-pprimary'

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="rounded-xl bg-pdanger/10 px-3.5 py-2.5 text-xs font-semibold text-pdanger">
          {error}
        </p>
      )}

      {/* Yangi kurs yaratish */}
      <form onSubmit={(e) => void handleCreateCourse(e)} className="rounded-2xl bg-pcard p-4 space-y-3">
        <h3 className="text-sm font-bold text-pfg">
          {ru ? 'Добавить новый курс' : 'Yangi kurs qo‘shish'}
        </h3>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="slug (masalan: yhq-video)" className={inputCls} required />
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className={inputCls}>
            <option value="">{ru ? 'Общий (без предмета)' : 'Umumiy (fansiz)'}</option>
            {SUBJECT_BASES.map((s) => (
              <option key={s.id} value={s.id}>{ru ? s.nameRu : s.name}</option>
            ))}
          </select>
          <input value={titleUz} onChange={(e) => setTitleUz(e.target.value)} placeholder="Nomi (UZ)" className={inputCls} required />
          <input value={titleRu} onChange={(e) => setTitleRu(e.target.value)} placeholder="Название (RU)" className={inputCls} required />
          <select value={accessMode} onChange={(e) => setAccessMode(e.target.value as CourseAccessMode)} className={inputCls}>
            <option value="free">{ru ? 'Бесплатно (free)' : 'Bepul (free)'}</option>
            <option value="pro">{ru ? 'Только Pro (pro)' : 'Faqat Pro (pro)'}</option>
            <option value="paid">{ru ? 'Только платный (paid)' : 'Faqat pullik (paid)'}</option>
            <option value="pro_or_paid">{ru ? 'Pro или отдельно (pro_or_paid)' : 'Pro yoki alohida (pro_or_paid)'}</option>
          </select>
          <input value={priceUzs} onChange={(e) => setPriceUzs(e.target.value)} type="number" min={0} placeholder={ru ? 'Цена (UZS)' : 'Narxi (UZS)'} className={inputCls} />
          <input value={instructorName} onChange={(e) => setInstructorName(e.target.value)} placeholder={ru ? 'Преподаватель' : 'Ustoz ismi'} className={`${inputCls} sm:col-span-2`} />
        </div>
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
            return (
              <div key={c.id} className="rounded-2xl bg-pcard p-4">
                <div className="flex items-start justify-between gap-2">
                  <button type="button" onClick={() => toggleExpand(c.id)} className="min-w-0 flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold text-pfg">{ru ? c.titleRu : c.titleUz}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          c.status === 'published' ? 'bg-psuccess/15 text-psuccess' : 'bg-psurface text-pmuted'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-pmuted">
                      /{c.slug} · {c.accessMode} · {c.priceUzs.toLocaleString('uz-UZ')} {ru ? 'сум' : 'so‘m'}
                    </p>
                  </button>
                  <div className="flex shrink-0 items-center gap-1.5">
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
                      className="grid size-8 place-items-center rounded-lg bg-psurface text-pdanger hover:bg-pdanger/15"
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

                {isOpen && structure && structure.id === c.id && (
                  <div className="mt-4 space-y-3 border-t border-pline pt-3">
                    {structure.modules.map((m) => (
                      <div key={m.id} className="rounded-xl bg-psurface p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-pfg">{ru ? m.titleRu : m.titleUz}</span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setLessonModId(lessonModId === m.id ? null : m.id)}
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

                        {m.lessons.map((l) => (
                          <div key={l.id} className="flex items-center justify-between rounded-lg bg-pcard px-2.5 py-2 text-xs">
                            <span className="truncate text-pfg">
                              [{l.lessonType}] {ru ? l.titleRu : l.titleUz} {l.isFreePreview ? (ru ? '· Бесплатно' : '· Bepul') : ''}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleDeleteLesson(l.id, c.id)}
                              className="text-pdanger"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}

                        {lessonModId === m.id && (
                          <div className="space-y-2 rounded-xl bg-pcard p-3">
                            <select value={lessonType} onChange={(e) => setLessonType(e.target.value as CourseLessonType)} className={inputCls}>
                              <option value="video">{ru ? 'Видео (Bunny HLS)' : 'Video (Bunny HLS)'}</option>
                              <option value="interactive">{ru ? 'Интерактивный урок' : 'Interaktiv dars'}</option>
                              <option value="quiz">{ru ? 'Тест / Quiz' : 'Test / Quiz'}</option>
                              <option value="live_replay">{ru ? 'Запись Live (LiveKit)' : 'Live Replay (LiveKit)'}</option>
                            </select>
                            <input value={lessonTitleUz} onChange={(e) => setLessonTitleUz(e.target.value)} placeholder={lessonType === 'live_replay' ? 'Dars nomi (UZ, ixtiyoriy)' : 'Dars nomi (UZ)'} className={inputCls} />
                            <input value={lessonTitleRu} onChange={(e) => setLessonTitleRu(e.target.value)} placeholder={lessonType === 'live_replay' ? 'Название (RU, опционально)' : 'Название урока (RU)'} className={inputCls} />
                            {lessonType === 'video' && (
                              <input value={videoProviderId} onChange={(e) => setVideoProviderId(e.target.value)} placeholder="Bunny Video GUID" className={inputCls} />
                            )}
                            {lessonType === 'interactive' && (
                              <input value={interactiveRef} onChange={(e) => setInteractiveRef(e.target.value)} placeholder="/darslik/rus-tili" className={inputCls} />
                            )}
                            {lessonType === 'quiz' && (
                              <input value={quizTopicId} onChange={(e) => setQuizTopicId(e.target.value)} type="number" min={1} placeholder={ru ? 'ID темы теста' : 'Test mavzu ID'} className={inputCls} />
                            )}
                            {lessonType === 'live_replay' && (
                              <input value={liveRoomId} onChange={(e) => setLiveRoomId(e.target.value)} type="number" min={1} placeholder={ru ? 'ID live-комнаты' : 'Live xona ID'} className={inputCls} />
                            )}
                            <label className="flex items-center gap-2 text-xs text-pmuted">
                              <input type="checkbox" checked={isFreePreview} onChange={(e) => setIsFreePreview(e.target.checked)} />
                              {ru ? 'Бесплатный preview-урок' : 'Bepul preview dars'}
                            </label>
                            <Button variant="primary" size="sm" block onClick={() => void handleAddLesson(m.id, c.id)}>
                              {ru ? 'Сохранить урок' : 'Darsni saqlash'}
                            </Button>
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
