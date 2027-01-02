import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, ChevronRight, Film, Image as ImageIcon, Layers, Play, Search, Volume2 } from 'lucide-react'
import { PageHeader } from '../../shared/components/ui/page-header'
import { Button } from '../../shared/components/ui/button'
import { config } from '../../shared/config'
import { goBack } from '../../shared/lib/navigation'
import { playSound } from '../../shared/lib/sounds'
import { useAppStore } from '../../shared/store/useAppStore'
import {
  fetchBrilliantCatalog,
  peekBrilliantCatalog,
  type BrilliantCatalogIndex,
} from './brilliantCatalogClient'
import { loadBrilliantManager } from './brilliantManager'

type SectionTab = 'ALL' | 'MATH' | 'PROGRAMMING_CS' | 'DATA_SCIENCE' | 'OTHER' | 'MEDIA'

const SECTION_LABELS: Record<SectionTab, { uz: string; ru: string }> = {
  ALL: { uz: 'Barchasi', ru: 'Все' },
  MATH: { uz: 'Matematika', ru: 'Математика' },
  PROGRAMMING_CS: { uz: 'Dasturlash va CS', ru: 'Программирование и CS' },
  DATA_SCIENCE: { uz: 'Data & AI', ru: 'Data и AI' },
  OTHER: { uz: 'Fizika va fan', ru: 'Физика и наука' },
  MEDIA: { uz: 'Media va Video', ru: 'Медиа и Видео' },
}

const SECTION_ORDER: readonly SectionTab[] = ['ALL', 'MATH', 'PROGRAMMING_CS', 'DATA_SCIENCE', 'OTHER', 'MEDIA']

interface HeroMediaMeta {
  videoFile: string
  posterFile: string
  titleUz: string
  titleRu: string
  subtitleUz: string
  subtitleRu: string
}

const SECTION_HERO_MEDIA: Record<Exclude<SectionTab, 'MEDIA'>, HeroMediaMeta> = {
  ALL: {
    videoFile: 'concepts-click-mobile.1oow8-0l0b-58.mp4',
    posterFile: 'concepts-click-mobile.0voya5vqh_qzy.jpg',
    titleUz: 'Vizual va interaktiv o‘rganish',
    titleRu: 'Визуальное и интерактивное обучение',
    subtitleUz: 'Barcha 74 ta kurs, interaktiv vidjetlar, animatsiyalar va ovozlar 1:1 ulangan.',
    subtitleRu: 'Все 74 курса, интерактивные виджеты, анимации и звуки подключены 1:1.',
  },
  MATH: {
    videoFile: 'algebra-mobile.2pnuflhovauua.mp4',
    posterFile: 'algebra-mobile-poster.0hus7on7yih1g.webp',
    titleUz: 'Matematika va Algebra',
    titleRu: 'Математика и Алгебра',
    subtitleUz: 'Boshlang‘ich arifmetikadan chiziqli algebra, hosila va integrallargacha.',
    subtitleRu: 'От базовой арифметики до линейной алгебры, производных и интегралов.',
  },
  PROGRAMMING_CS: {
    videoFile: 'cs-computer-science.0tofzrpk2mfdj.mp4',
    posterFile: 'cs-computer-science.3vjv4tfr2zc1_.png',
    titleUz: 'Dasturlash va Kompyuter fanlari',
    titleRu: 'Программирование и Computer Science',
    subtitleUz: 'Python, algoritmlar, ma’lumotlar tuzilmasi, kvant va kriptovalyuta.',
    subtitleRu: 'Python, алгоритмы, структуры данных, квантовые вычисления и крипто.',
  },
  DATA_SCIENCE: {
    videoFile: 'cs-ai.1depfat1lqg0z.mp4',
    posterFile: 'cs-ai.2oykzsmmv11ir.png',
    titleUz: 'Sun’iy intellekt va Data Science',
    titleRu: 'Искусственный интеллект и Data Science',
    subtitleUz: 'LLM va neyron tarmoqlar qanday ishlashi, ehtimollik va vizual tahlil.',
    subtitleRu: 'Как работают LLM и нейросети, теория вероятностей и анализ данных.',
  },
  OTHER: {
    videoFile: 'built-to-think-mobile.23j5kb7c66m8k.mp4',
    posterFile: 'built-to-think-mobile.2fese3ariba-r.jpg',
    titleUz: 'Fizika, Elektr zanjirlar va Mantiq',
    titleRu: 'Физика, Электрические цепи и Логика',
    subtitleUz: 'Kundalik fizika, nisbiylik nazariyasi, mantiqiy masalalar va 100 kunlik jumboqlar.',
    subtitleRu: 'Физика вокруг нас, теория относительности, логика и головоломки.',
  },
}

interface MediaManifestPayload {
  videos: Array<{ file: string; bytes: number }>
  showcase: Array<{ file: string; bytes: number }>
  images: Array<{ file: string; bytes: number }>
  narration: Array<{ file: string; bytes: number }>
  rive: string[]
  sounds: string[]
}

let cachedMediaManifest: MediaManifestPayload | null = null

function mediaUrl(category: 'videos' | 'showcase' | 'images' | 'narration', relPath: string): string {
  return `${config.apiBaseUrl}/brilliant/media/${category}/${relPath}`
}

function readCoursePassedCount(slug: string): number {
  if (typeof window === 'undefined') return 0
  try {
    const raw = localStorage.getItem(`kivvi-brilliant-${slug}-passed`)
    if (!raw) return 0
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.length : 0
  } catch {
    return 0
  }
}

function cleanMediaLabel(filename: string): string {
  const base = filename.split('/').pop() ?? filename
  return base
    .replace(/\.[a-z0-9_-]{8,}\.(mp4|webm|png|webp|svg|jpg|mp3)$/i, '')
    .replace(/\.(mp4|webm|png|webp|svg|jpg|mp3)$/i, '')
    .replace(/^\d+_brilliant-/, '')
    .replace(/[-_]+/g, ' ')
    .trim()
}

function BrilliantMediaGallery({ ru }: { ru: boolean }) {
  const [manifest, setManifest] = useState<MediaManifestPayload | null>(() => cachedMediaManifest)
  const [subTab, setSubTab] = useState<'showcase' | 'videos' | 'images' | 'voice'>('showcase')
  const [activeVideo, setActiveVideo] = useState<{ cat: 'showcase' | 'videos'; file: string } | null>(null)
  const [playingVoice, setPlayingVoice] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (cachedMediaManifest) return
    let active = true
    void (async () => {
      try {
        const staticRes = await fetch('/brilliant/media-manifest.json')
        if (staticRes.ok) {
          const m = (await staticRes.json()) as MediaManifestPayload
          cachedMediaManifest = m
          if (active) setManifest(m)
          return
        }
      } catch {
        // fallback to API
      }
      try {
        const apiRes = await fetch(`${config.apiBaseUrl}/brilliant/media-manifest`)
        if (apiRes.ok) {
          const m = (await apiRes.json()) as MediaManifestPayload
          cachedMediaManifest = m
          if (active) setManifest(m)
        }
      } catch {
        // ignore
      }
    })()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [])

  const mp4Videos = useMemo(
    () => (manifest?.videos ?? []).filter((v) => v.file.endsWith('.mp4')),
    [manifest],
  )

  const featuredImages = useMemo(
    () => (manifest?.images ?? []).filter((img) => /\.(png|webp|svg)$/i.test(img.file)).slice(0, 48),
    [manifest],
  )

  const voiceSamples = useMemo(
    () => (manifest?.narration ?? []).slice(0, 36),
    [manifest],
  )

  const handlePlayVoice = (relFile: string) => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    if (playingVoice === relFile) {
      setPlayingVoice(null)
      return
    }
    const audio = new Audio(mediaUrl('narration', relFile))
    audioRef.current = audio
    setPlayingVoice(relFile)
    audio.onended = () => setPlayingVoice((cur) => (cur === relFile ? null : cur))
    audio.onerror = () => setPlayingVoice((cur) => (cur === relFile ? null : cur))
    void audio.play().catch(() => setPlayingVoice(null))
  }

  if (!manifest) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-36 animate-pulse rounded-2xl bg-psurface" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'showcase' as const, icon: Film, label: ru ? `UI Анимации (${manifest.showcase.length})` : `UI Animatsiyalar (${manifest.showcase.length})` },
          { id: 'videos' as const, icon: Play, label: ru ? `Видео превью (${mp4Videos.length})` : `Video prevyular (${mp4Videos.length})` },
          { id: 'images' as const, icon: ImageIcon, label: ru ? `Иллюстрации (${manifest.images.length})` : `Illyustratsiyalar (${manifest.images.length})` },
          { id: 'voice' as const, icon: Volume2, label: ru ? `Голос Koji (${manifest.narration.length})` : `Koji ovozlari (${manifest.narration.length})` },
        ].map((item) => {
          const Icon = item.icon
          const active = subTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playSound('click')
                setSubTab(item.id)
              }}
              className={
                active
                  ? 'inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-pprimary px-3.5 py-1.5 text-[13px] font-bold text-ponprimary'
                  : 'inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-psurface px-3.5 py-1.5 text-[13px] font-semibold text-pfg hover:opacity-80'
              }
            >
              <Icon size={14} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>

      {activeVideo && (
        <div className="overflow-hidden rounded-2xl bg-pcard p-3 shadow-sm">
          <video
            key={activeVideo.file}
            src={mediaUrl(activeVideo.cat, activeVideo.file)}
            controls
            autoPlay
            loop
            playsInline
            className="mx-auto max-h-[360px] w-full rounded-xl bg-psurface object-contain"
          />
          <p className="mt-2 text-center text-xs font-semibold capitalize text-pmuted">
            {cleanMediaLabel(activeVideo.file)}
          </p>
        </div>
      )}

      {subTab === 'showcase' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {manifest.showcase.map((item) => (
            <button
              key={item.file}
              type="button"
              onClick={() => setActiveVideo({ cat: 'showcase', file: item.file })}
              className="flex cursor-pointer items-center gap-3 rounded-2xl bg-pcard p-3.5 text-left shadow-sm transition-transform active:scale-[0.99]"
            >
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-psurface text-pprimary">
                <Play size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14.5px] font-bold capitalize text-pfg">
                  {cleanMediaLabel(item.file)}
                </div>
                <div className="text-xs text-pmuted">{Math.round(item.bytes / 1024)} KB · MP4</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {subTab === 'videos' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {mp4Videos.map((item) => (
            <button
              key={item.file}
              type="button"
              onClick={() => setActiveVideo({ cat: 'videos', file: item.file })}
              className="flex cursor-pointer items-center gap-3 rounded-2xl bg-pcard p-3.5 text-left shadow-sm transition-transform active:scale-[0.99]"
            >
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-psurface text-pprimary">
                <Film size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14.5px] font-bold capitalize text-pfg">
                  {cleanMediaLabel(item.file)}
                </div>
                <div className="text-xs text-pmuted">{Math.round(item.bytes / 1024)} KB · MP4</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {subTab === 'images' && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {featuredImages.map((img) => (
            <div key={img.file} className="flex flex-col items-center gap-2 rounded-2xl bg-pcard p-3 shadow-sm">
              <img
                src={mediaUrl('images', img.file)}
                alt={cleanMediaLabel(img.file)}
                loading="lazy"
                className="h-24 w-full rounded-xl bg-psurface object-contain p-1.5"
              />
              <span className="w-full truncate text-center text-[11.5px] font-semibold capitalize text-pmuted">
                {cleanMediaLabel(img.file)}
              </span>
            </div>
          ))}
        </div>
      )}

      {subTab === 'voice' && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {voiceSamples.map((v) => {
            const isPlaying = playingVoice === v.file
            return (
              <button
                key={v.file}
                type="button"
                onClick={() => handlePlayVoice(v.file)}
                className="flex cursor-pointer items-center gap-3 rounded-2xl bg-pcard p-3 text-left shadow-sm transition-transform active:scale-[0.99]"
              >
                <div
                  className={
                    isPlaying
                      ? 'grid size-10 shrink-0 place-items-center rounded-xl bg-pprimary text-ponprimary'
                      : 'grid size-10 shrink-0 place-items-center rounded-xl bg-psurface text-pprimary'
                  }
                >
                  <Volume2 size={17} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] font-bold text-pfg">
                    {v.file.replace(/^eleven_v4_turbo\//, '')}
                  </div>
                  <div className="text-xs text-pmuted">
                    {isPlaying ? (ru ? 'Воспроизводится...' : 'Ijro etilmoqda...') : `${Math.round(v.bytes / 1024)} KB · MP3`}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function BrilliantCatalogPage() {
  const navigate = useNavigate()
  const lang = useAppStore((s) => s.settings.language)
  const ru = lang === 'ru'

  const [data, setData] = useState<BrilliantCatalogIndex | null>(() => peekBrilliantCatalog())
  const [loading, setLoading] = useState(() => peekBrilliantCatalog() === null)
  const [error, setError] = useState(false)
  const [query, setQuery] = useState('')
  const [section, setSection] = useState<SectionTab>('ALL')
  const [retryNonce, setRetryNonce] = useState(0)

  // Katalogga kirgan zahoti Elm widget dvigatelini fonda qizdirib qo'yamiz
  useEffect(() => {
    void loadBrilliantManager().catch(() => {})
  }, [])

  useEffect(() => {
    const cached = peekBrilliantCatalog()
    if (cached && retryNonce === 0) {
      setData(cached)
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    setError(false)
    void fetchBrilliantCatalog()
      .then((payload) => {
        if (!active) return
        setData(payload)
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setError(true)
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [retryNonce])

  const filtered = useMemo(() => {
    if (!data || section === 'MEDIA') return []
    const q = query.trim().toLowerCase()
    return data.courses.filter((c) => {
      if (section !== 'ALL' && c.section !== section) return false
      if (!q) return true
      return (
        c.title.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      )
    })
  }, [data, query, section])

  const heroMeta = section !== 'MEDIA' ? SECTION_HERO_MEDIA[section] : null

  return (
    <div className="min-h-full bg-pcanvas text-pfg">
      <PageHeader
        title="Brilliant 1:1"
        subtitle={
          data
            ? ru
              ? `${data.totalCourses} курсов · ${data.totalAvailableLessons} уроков`
              : `${data.totalCourses} ta kurs · ${data.totalAvailableLessons} ta dars`
            : undefined
        }
        size="lg"
        onBack={() => goBack(navigate)}
      />

      <div className="mx-auto w-full max-w-[920px] space-y-4 px-4 pb-10 pt-2">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {SECTION_ORDER.map((key) => {
            const active = section === key
            const label = SECTION_LABELS[key][ru ? 'ru' : 'uz']
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  playSound('click')
                  setSection(key)
                }}
                className={
                  active
                    ? 'shrink-0 cursor-pointer rounded-full bg-pfg px-3.5 py-1.5 text-[13px] font-bold text-pcanvas transition-opacity'
                    : 'shrink-0 cursor-pointer rounded-full bg-psurface px-3.5 py-1.5 text-[13px] font-semibold text-pfg transition-opacity hover:opacity-80'
                }
              >
                {label}
              </button>
            )
          })}
        </div>

        {section === 'MEDIA' ? (
          <BrilliantMediaGallery ru={ru} />
        ) : (
          <>
            {heroMeta && !query.trim() && (
              <div className="flex flex-col gap-3.5 overflow-hidden rounded-2xl bg-pcard p-4 shadow-sm sm:flex-row sm:items-center">
                <video
                  key={heroMeta.videoFile}
                  src={mediaUrl('videos', heroMeta.videoFile)}
                  poster={mediaUrl('images', heroMeta.posterFile)}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-36 w-full shrink-0 rounded-xl bg-psurface object-cover sm:h-28 sm:w-48"
                />
                <div className="min-w-0 flex-1">
                  <h2 className="text-[17px] font-extrabold leading-snug text-pfg">
                    {ru ? heroMeta.titleRu : heroMeta.titleUz}
                  </h2>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-pmuted">
                    {ru ? heroMeta.subtitleRu : heroMeta.subtitleUz}
                  </p>
                </div>
              </div>
            )}

            <div className="relative">
              <Search
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-pmuted"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={ru ? 'Поиск по 74 курсам...' : '74 ta kurs ichidan qidirish...'}
                className="h-11 w-full rounded-2xl border border-pline bg-psurface pl-10 pr-4 text-[15px] text-pfg placeholder:text-pmuted focus:border-pprimary focus:outline-none"
              />
            </div>

            {loading && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-28 animate-pulse rounded-2xl bg-psurface" />
                ))}
              </div>
            )}

            {error && !loading && (
              <div className="space-y-3 rounded-2xl bg-pcard p-5 text-center shadow-sm">
                <p className="text-sm font-semibold text-pdanger">
                  {ru
                    ? 'Не удалось загрузить каталог Brilliant 1:1.'
                    : 'Brilliant 1:1 katalogini yuklab bo‘lmadi.'}
                </p>
                <Button variant="secondary" size="sm" onClick={() => setRetryNonce((n) => n + 1)}>
                  {ru ? 'Повторить' : 'Qayta urinish'}
                </Button>
              </div>
            )}

            {!loading && !error && filtered.length === 0 && (
              <div className="rounded-2xl bg-pcard p-6 text-center text-sm text-pmuted shadow-sm">
                {ru ? 'Курсы не найдены.' : 'Hech qanday kurs topilmadi.'}
              </div>
            )}

            {!loading && !error && filtered.length > 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filtered.map((course) => {
                  const doneCount = readCoursePassedCount(course.slug)
                  const pct =
                    course.availableLessonsCount > 0
                      ? Math.min(100, Math.round((doneCount / course.availableLessonsCount) * 100))
                      : 0
                  return (
                    <button
                      key={course.slug}
                      type="button"
                      onClick={() => {
                        playSound('click')
                        navigate(`/brilliant/${course.slug}`)
                      }}
                      className="group flex w-full cursor-pointer items-center gap-3.5 rounded-2xl bg-pcard p-4 text-left shadow-sm transition-transform active:scale-[0.99]"
                    >
                      {course.imageUrl ? (
                        <img
                          src={course.imageUrl}
                          alt=""
                          loading="lazy"
                          className="size-14 shrink-0 rounded-xl bg-psurface object-contain p-1.5"
                        />
                      ) : (
                        <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-psurface text-pprimary">
                          <BookOpen size={24} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[15.5px] font-bold text-pfg">{course.title}</div>
                        {course.description && (
                          <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-pmuted">
                            {course.description}
                          </p>
                        )}
                        <div className="mt-2 flex items-center gap-3 text-[12px] font-semibold text-pmuted">
                          <span className="inline-flex items-center gap-1">
                            <Layers size={13} />
                            {course.chaptersCount} {ru ? 'глав' : 'bob'}
                          </span>
                          <span>
                            {doneCount > 0
                              ? `${doneCount}/${course.availableLessonsCount} ${ru ? 'уроков' : 'dars'}`
                              : `${course.availableLessonsCount} ${ru ? 'уроков' : 'dars'}`}
                          </span>
                        </div>
                        {pct > 0 && (
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-psurface">
                            <div className="h-full rounded-full bg-psuccess" style={{ width: `${pct}%` }} />
                          </div>
                        )}
                      </div>

                      <ChevronRight
                        size={18}
                        className="shrink-0 text-pmuted transition-transform group-hover:translate-x-0.5"
                      />
                    </button>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
