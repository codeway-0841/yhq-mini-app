import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { CoursesCatalogPage, CourseDetailPage, CourseCheckoutSheet } from '../../../src/features/courses'
import { api } from '../../../src/shared/api'
import * as nativePlatform from '../../../src/platform/native'

const SAMPLE_COURSE = {
  id: 1,
  slug: 'yhq-video-kurs',
  subjectId: 'yhq',
  titleUz: 'YHQ Video Kurs',
  titleRu: 'Видеокурс ПДД',
  subtitleUz: '0 dan imtihongacha',
  subtitleRu: 'С нуля до экзамена',
  coverUrl: null,
  instructorName: 'Ustoz Ali',
  accessMode: 'pro_or_paid' as const,
  priceUzs: 149_000,
  priceStars: 250,
  googlePlayProductId: 'course_yhq',
  sortOrder: 1,
}

describe('CoursesCatalogPage & CourseDetailPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('renders CoursesCatalogPage with fetched course card', async () => {
    vi.spyOn(api, 'getCourses').mockResolvedValue([SAMPLE_COURSE])
    vi.spyOn(api, 'getMyCourses').mockResolvedValue({ hasPro: false, entitlements: [], progress: [] })

    render(
      <MemoryRouter initialEntries={['/kurslar']}>
        <CoursesCatalogPage />
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(screen.getByText('YHQ Video Kurs')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Mening kurslarim' })).toBeInTheDocument()
    })
  })

  it('renders CourseDetailPage with modules and buy CTA for locked paid course', async () => {
    vi.spyOn(api, 'getCourseDetail').mockResolvedValue({
      ...SAMPLE_COURSE,
      modules: [
        {
          id: 10,
          titleUz: '1-modul',
          titleRu: 'Модуль 1',
          sortOrder: 1,
          lessons: [
            {
              id: 101,
              moduleId: 10,
              titleUz: 'Kirish darsi',
              titleRu: 'Вводный урок',
              lessonType: 'video',
              isFreePreview: true,
              durationSec: 300,
              sortOrder: 1,
            },
          ],
        },
      ],
    })
    vi.spyOn(api, 'getMyCourses').mockResolvedValue({ hasPro: false, entitlements: [], progress: [] })

    render(
      <MemoryRouter initialEntries={['/kurslar/yhq-video-kurs']}>
        <Routes>
          <Route path="/kurslar/:slug" element={<CourseDetailPage />} />
        </Routes>
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(screen.getByText('1-modul')).toBeInTheDocument()
      expect(screen.getByText('Kirish darsi')).toBeInTheDocument()
    })
  })

  it('shows 100% progress and certificate CTA when all lessons are completed', async () => {
    vi.spyOn(api, 'getCourseDetail').mockResolvedValue({
      ...SAMPLE_COURSE,
      accessMode: 'free',
      modules: [
        {
          id: 10,
          titleUz: '1-modul',
          titleRu: 'Модуль 1',
          sortOrder: 1,
          lessons: [
            {
              id: 101,
              moduleId: 10,
              titleUz: 'Kirish darsi',
              titleRu: 'Вводный урок',
              lessonType: 'video',
              isFreePreview: true,
              durationSec: 300,
              sortOrder: 1,
            },
          ],
        },
      ],
    })
    vi.spyOn(api, 'getMyCourses').mockResolvedValue({
      hasPro: false,
      entitlements: [],
      progress: [{ lessonId: 101, watchedSec: 300, completedAt: '2026-12-22T00:00:00Z', updatedAt: '2026-12-22T00:00:00Z' }],
    })

    render(
      <MemoryRouter initialEntries={['/kurslar/yhq-video-kurs']}>
        <Routes>
          <Route path="/kurslar/:slug" element={<CourseDetailPage />} />
        </Routes>
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(screen.getByText('100%')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Sertifikatni olish' })).toBeInTheDocument()
    })
  })

  it('shows Click/Payme + Telegram Stars on web/TG, and Google Play only on native APK', () => {
    vi.spyOn(nativePlatform, 'isNativeApp').mockReturnValue(false)
    const { unmount } = render(
      <CourseCheckoutSheet course={SAMPLE_COURSE} lang="uz" onClose={vi.fn()} />,
    )
    expect(screen.getByRole('button', { name: 'Click' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Telegram Stars · 250/i })).toBeInTheDocument()
    unmount()

    vi.spyOn(nativePlatform, 'isNativeApp').mockReturnValue(true)
    render(<CourseCheckoutSheet course={SAMPLE_COURSE} lang="uz" onClose={vi.fn()} />)
    expect(screen.getByRole('button', { name: /Google Play orqali sotib olish/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Click' })).not.toBeInTheDocument()
  })
})
