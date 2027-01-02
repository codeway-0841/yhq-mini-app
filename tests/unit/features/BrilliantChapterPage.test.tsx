import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'

const {
  mockNavigate,
  mockLoadManager,
  mockMountWidgets,
  mockCheckWidget,
  mockDismissFeedback,
  mockStartOver,
} = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockLoadManager: vi.fn(),
  mockMountWidgets: vi.fn(),
  mockCheckWidget: vi.fn(),
  mockDismissFeedback: vi.fn(),
  mockStartOver: vi.fn(),
}))

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return { ...actual, useNavigate: () => mockNavigate }
})

vi.mock('../../../src/features/courses/brilliantManager', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../../src/features/courses/brilliantManager')>()
  return {
    ...actual,
    loadBrilliantManager: mockLoadManager,
    mountBrilliantWidgets: mockMountWidgets,
    checkBrilliantWidget: mockCheckWidget,
    dismissBrilliantFeedback: mockDismissFeedback,
    startOverBrilliantWidget: mockStartOver,
  }
})

vi.mock('../../../src/features/lessons', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../src/features/lessons')>()
  return {
    ...actual,
    PathMascot: () => <span data-testid="mock-koji" />,
    BrilliantCourseMap: ({
      courseTitle,
      blocks,
      renderOverlay,
    }: {
      courseTitle: string
      blocks: Array<{ id: number; titleUz: string; sections: Array<{ key: string; title: string }> }>
      renderOverlay?: (ctx: {
        block: { id: number; titleUz: string; sections: Array<{ key: string; title: string }> }
        sectionIdx: number
        section: { key: string; title: string }
        quiz: boolean
        practiceMode: boolean
        close: () => void
        nextTopic: () => void
        selectSection: (idx: number) => void
        onPracticeReady: () => void
      }) => React.ReactNode
    }) => {
      const [openIdx, setOpenIdx] = React.useState<number | null>(null)
      const block = blocks[0]
      return (
        <div>
          <h1>{courseTitle}</h1>
          <h2>{block.titleUz}</h2>
          {block.sections.map((sec, i) => (
            <button key={sec.key} type="button" onClick={() => setOpenIdx(i)}>
              {sec.title}
            </button>
          ))}
          {openIdx !== null &&
            renderOverlay?.({
              block,
              sectionIdx: openIdx,
              section: block.sections[openIdx],
              quiz: false,
              practiceMode: false,
              close: () => setOpenIdx(null),
              nextTopic: () => {},
              selectSection: () => {},
              onPracticeReady: () => {},
            })}
        </div>
      )
    },
  }
})

import React from 'react'
import BrilliantChapterPage, {
  renderBrilliantMarkdown,
} from '../../../src/features/courses/BrilliantChapterPage'
import { useAppStore } from '../../../src/shared/store/useAppStore'

const MOCK_MANIFEST = {
  course: 'geometry-fundamentals',
  chapter: 'introduction-73',
  chapterName: 'Polygons',
  lessons: [
    { slug: 'polygons-angles-3', pages: 2 },
    { slug: 'external-angles', pages: 3 },
  ],
}

const MOCK_LESSON_1 = {
  slug: 'polygons-angles-3',
  lesson: {
    title: 'Angles in Polygons',
    content: {
      glossary: [
        { term: 'hexagon', label: 'hexagon', definition: 'A **hexagon** is a polygon with six sides.' },
      ],
    },
  },
  lessonContent: {
    pages: [
      {
        components: [
          { __typename: 'LessonText', text: '# Angles in Polygons' },
          {
            __typename: 'LessonInteractive',
            asset: { name: 'LessonPolygonsAngles3V17_Interactive1' },
          },
        ],
      },
      {
        components: [
          {
            __typename: 'LessonProblem',
            difficulty: 'BASIC',
            prompt: [{ __typename: 'LessonText', text: 'Rotate the [^hexagon] into the target.' }],
            solvable: { name: 'LessonPolygonsAngles3V17_Problem1_Solvable', forceLightMode: true },
            explanation: {
              content: [
                [{ __typename: 'LessonText', text: 'A regular hexagon fits every **60** degrees.' }],
              ],
            },
          },
        ],
      },
      {
        components: [
          {
            __typename: 'LessonInteractive',
            asset: { name: 'LessonPolygonsAngles3V17_Interactive4', forceLightMode: true },
          },
          {
            __typename: 'LessonProblem',
            difficulty: 'BASIC',
            prompt: [
              { __typename: 'LessonText', text: 'How many regular hexagons can touch point **A**?' },
            ],
            solvable: { name: 'LessonPolygonsAngles3V17_Problem2_Solvable', forceLightMode: false },
          },
        ],
      },
    ],
  },
}

const MOCK_BUNDLE_1 = {
  compiledJs: 'window.Elm = window.Elm || {};',
  interactivesManifest: {
    LessonPolygonsAngles3V17_Interactive1: {
      data: { moduleName: 'LessonPolygonsAngles3V17Interactive1' },
    },
    LessonPolygonsAngles3V17_Interactive4: {
      data: { moduleName: 'LessonPolygonsAngles3V17Interactive4' },
    },
    LessonPolygonsAngles3V17_Problem1_Solvable: {
      data: { moduleName: 'LessonPolygonsAngles3V17Problem1Solvable' },
    },
    LessonPolygonsAngles3V17_Problem2_Solvable: {
      data: { moduleName: 'LessonPolygonsAngles3V17Problem2Solvable' },
    },
  },
}

describe('BrilliantChapterPage — Geometriya 1:1 (xarita + full-bleed dars)', () => {
  const mockManager = {
    setupInteractivesManager: vi.fn(),
    appendInteractives: vi.fn(),
    getCanCheckCorrectness: vi.fn(() => true),
  }

  beforeEach(() => {
    localStorage.clear()
    mockNavigate.mockReset()
    mockLoadManager.mockReset().mockResolvedValue(mockManager)
    mockMountWidgets.mockReset()
    mockCheckWidget.mockReset()
    mockDismissFeedback.mockReset()
    mockStartOver.mockReset()
    mockManager.getCanCheckCorrectness.mockReturnValue(true)

    useAppStore.setState((s) => ({
      ...s,
      settings: { ...s.settings, language: 'uz' },
    }))

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.endsWith('/manifest.json')) {
        return new Response(JSON.stringify(MOCK_MANIFEST), { status: 200 })
      }
      if (url.includes('lessons/polygons-angles-3.json')) {
        return new Response(JSON.stringify(MOCK_LESSON_1), { status: 200 })
      }
      if (url.includes('widget-bundles/polygons-angles-3.json')) {
        return new Response(JSON.stringify(MOCK_BUNDLE_1), { status: 200 })
      }
      if (url.includes('external-angles.json')) {
        return new Response(
          JSON.stringify({
            slug: 'external-angles',
            lesson: { title: 'Exterior and Interior Angles' },
            lessonContent: { pages: [] },
            compiledJs: '',
            interactivesManifest: {},
          }),
          { status: 200 },
        )
      }
      return new Response('{}', { status: 404 })
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('xaritadan darsni ochadi, glossariy, Start over va xato->qayta urinish->to‘g‘ri oqimini ishlatadi', async () => {
    render(<BrilliantChapterPage />)

    // 1. Kurs xaritasi (Geometry and Measurement -> Polygons)
    expect(screen.getByText('Geometry and Measurement')).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Angles in Polygons' })).toBeInTheDocument()
    })

    // Darsni ochish
    fireEvent.click(screen.getByRole('button', { name: 'Angles in Polygons' }))

    await waitFor(() => {
      expect(mockMountWidgets).toHaveBeenCalledWith(
        mockManager,
        'polygons-angles-3',
        MOCK_BUNDLE_1.compiledJs,
        MOCK_BUNDLE_1.interactivesManifest,
      )
    })

    // 1-bet -> 2-bet (masala)
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    await waitFor(() => {
      expect(screen.getByText(/Rotate the/i)).toBeInTheDocument()
    })

    // Glossariy so'zi (`hexagon`) bosilganda ta'rif chiqadi
    fireEvent.click(screen.getByRole('button', { name: 'hexagon' }))
    expect(screen.getByText(/is a polygon with six sides/i)).toBeInTheDocument()

    // Start over tugmasi StartOver xabarini yuboradi
    fireEvent.click(screen.getByRole('button', { name: /Start over/i }))
    expect(mockStartOver).toHaveBeenCalledWith('LessonPolygonsAngles3V17_Problem1_Solvable')

    // Solvable vidjetdan CanCheckCorrectnessChanged=true -> Tekshirish faollashadi
    const checkBtn = screen.getByRole('button', { name: /Tekshirish/i })
    expect(checkBtn).toBeDisabled()

    act(() => {
      window.dispatchEvent(
        new CustomEvent('bch-host-message', {
          detail: {
            assetAuthoredName: 'LessonPolygonsAngles3V17_Problem1_Solvable',
            message: { tag: 'CanCheckCorrectnessChanged', canCheckCorrectness: true },
          },
        }),
      )
    })
    expect(checkBtn).not.toBeDisabled()
    fireEvent.click(checkBtn)
    expect(mockCheckWidget).toHaveBeenCalledWith('LessonPolygonsAngles3V17_Problem1_Solvable')

    // Xato -> Nima uchun? -> Qayta urinish -> To'g'ri
    act(() => {
      window.dispatchEvent(
        new CustomEvent('bch-host-message', {
          detail: {
            assetAuthoredName: 'LessonPolygonsAngles3V17_Problem1_Solvable',
            message: { tag: 'MarkIncorrect', customMessage: 'Almost aligned!' },
          },
        }),
      )
    })
    expect(screen.getByTestId('practice-feedback-dock')).toHaveAttribute('data-state', 'wrong')
    fireEvent.click(screen.getByRole('button', { name: /Nima uchun\?/i }))
    expect(screen.getByText(/fits every/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Qayta urinish/i }))
    expect(mockDismissFeedback).toHaveBeenCalledWith('LessonPolygonsAngles3V17_Problem1_Solvable')

    act(() => {
      window.dispatchEvent(
        new CustomEvent('bch-host-message', {
          detail: {
            assetAuthoredName: 'LessonPolygonsAngles3V17_Problem1_Solvable',
            message: { tag: 'MarkCorrect' },
          },
        }),
      )
    })
    expect(screen.getByTestId('practice-feedback-dock')).toHaveAttribute('data-state', 'correct')
    expect(screen.getByText('+15 XP')).toBeInTheDocument()

    // 3-bet: forceLightMode=false (2x2 variant kartalari) -> .bch-widget-adaptive va Start over yo'q
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    await waitFor(() => {
      expect(screen.getByText(/How many regular hexagons/i)).toBeInTheDocument()
    })
    expect(document.querySelector('.bch-widget-adaptive[data-force-light="false"]')).not.toBeNull()
    expect(screen.queryByRole('button', { name: /Start over/i })).not.toBeInTheDocument()
  })

  it('preserves KaTeX sqrt SVG paths, raw < & operators, and display blocks in markdown', () => {
    const sample = [
      "Let's review: $$A$$'s first **singular value** is $$\\sigma_{1} = \\sqrt{\\max \\|A\\hat{v}_{1}\\|^2},$$ where $$0 < r.$$",
      '',
      '$$',
      '\\sigma_{k} = \\sqrt{\\max\\limits_{\\hat{v}_{k} \\in S} \\|A \\hat{v}_{k}\\|^2}:',
      '$$',
      '',
      '$$',
      '\\begin{align}',
      '\\vec{u}_1 &= \\hat{e}_3 \\\\',
      '\\vec{u}_2 &= \\hat{e}_2',
      '\\end{align}',
      '$$',
    ].join('\n')

    const html = renderBrilliantMarkdown(sample)
    expect(html).toContain('<svg')
    expect(html).not.toMatch(/<svg[^>]*><br\/>/)
    expect(html).toContain('bch-math-block')
    expect(html).toContain('katex-display')
    expect(html).not.toContain('katex-error')
  })
})
