import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ZvukiBukvyInteractivePhase1 } from '../../../src/features/darslik-rustili/ZvukiBukvyInteractivePhase1'
import { SonornyeInteractivePhase1 } from '../../../src/features/darslik-rustili/Block1Phase1Lessons'
import { BrilliantInteractiveEngine } from '../../../src/features/darslik-rustili/BrilliantInteractiveEngine'
import { CATALOG_WIDGET_DEMOS } from '../../../src/features/widgets-mvp/catalogDemos'
import { BLOCK1_SECOND_HALF_LESSONS } from '../../../src/features/darslik-rustili/Block1SecondHalfLessons'

vi.mock('../../../src/features/lessons', () => ({
  PathMascot: () => <div data-testid="koji-mascot" />,
}))

vi.mock('../../../src/shared/lib/speech', () => ({
  speak: vi.fn(),
  stopSpeaking: vi.fn(),
}))

vi.mock('../../../src/shared/lib/sounds', () => ({
  playSound: vi.fn(),
}))

describe('Brilliant Phase-1 Interactive Lessons', () => {
  it('shows warm amber Phase-1 retry sheet on wrong answer in ZvukiBukvyInteractivePhase1', () => {
    const onClose = vi.fn()
    const onStartPractice = vi.fn()
    render(<ZvukiBukvyInteractivePhase1 onClose={onClose} onStartPractice={onStartPractice} />)

    // Step 0: 1:1 Brilliant Intro screen
    expect(screen.getByText(/Tovushlar va harflar/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Enter wrong counts (2, 2 instead of 3, 3 for ДОМ)
    fireEvent.click(screen.getByRole('button', { name: '2' }))
    fireEvent.click(screen.getByRole('button', { name: '2' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))

    expect(screen.getByText(/Yana bir oz\./i)).toBeTruthy()
    expect(screen.getByRole('button', { name: /Qayta urinish/i })).toBeTruthy()
    expect(document.querySelector('.brilliant-practice-dock')).toHaveAttribute('data-state', 'wrong')
    expect(onStartPractice).not.toHaveBeenCalled()
  })

  it('completes SonornyeInteractivePhase1 and hands off to real TopicCheck via onStartPractice', () => {
    const onClose = vi.fn()
    const onStartPractice = vi.fn()
    render(<SonornyeInteractivePhase1 onClose={onClose} onStartPractice={onStartPractice} />)

    // Step 1: pick М and Р
    fireEvent.click(screen.getByRole('button', { name: 'М' }))
    fireEvent.click(screen.getByRole('button', { name: 'Р' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Step 2: 5 sonor orbs reveal
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Step 3: ЛИМОН → Л, М, Н
    fireEvent.click(screen.getByRole('button', { name: 'Л' }))
    fireEvent.click(screen.getByRole('button', { name: 'М' }))
    fireEvent.click(screen.getByRole('button', { name: 'Н' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Step 4: Synthesis → hand off to Skill Check Rive in real TopicCheck
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(onStartPractice).toHaveBeenCalledTimes(1)
  })

  it('completes 3-act Syllable Slicer (Block 1 sec 8) via BrilliantInteractiveEngine', () => {
    const onClose = vi.fn()
    const onStartPractice = vi.fn()
    render(
      <BrilliantInteractiveEngine
        spec={BLOCK1_SECOND_HALF_LESSONS[8]}
        onClose={onClose}
        onStartPractice={onStartPractice}
      />,
    )

    // Act 1 (Kashfiyot): Syllable slicer МО | ЛО | КО (gaps 1 and 3)
    expect(screen.getByText('KASHFIYOT')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'split-1' }))
    fireEvent.click(screen.getByRole('button', { name: 'split-3' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Act 2 (Qoida): Rule card
    expect(screen.getByText('QOIDA')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Act 3 (Amaliyot 1): МА | ШИ | НА (gaps 1 and 3)
    expect(screen.getByText('AMALIYOT')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'split-1' }))
    fireEvent.click(screen.getByRole('button', { name: 'split-3' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Act 3 (Amaliyot 2): Sorter (left = Ochiq: ВО, КО; right = Yopiq: ДОМ, СОН)
    fireEvent.click(screen.getByRole('button', { name: 'ВО' }))
    fireEvent.click(screen.getByRole('button', { name: 'КО' }))
    fireEvent.click(screen.getByText(/Yopiq bo‘g‘in/i))
    fireEvent.click(screen.getByRole('button', { name: 'ДОМ' }))
    fireEvent.click(screen.getByRole('button', { name: 'СОН' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(onStartPractice).toHaveBeenCalledTimes(1)
  })

  it('completes 3-act Phonetic X-Ray (Block 1 sec 10) with blank_fill and amber retry sheet', () => {
    const onClose = vi.fn()
    const onStartPractice = vi.fn()
    render(
      <BrilliantInteractiveEngine
        spec={BLOCK1_SECOND_HALF_LESSONS[10]}
        onClose={onClose}
        onStartPractice={onStartPractice}
      />,
    )

    // Act 1 (Kashfiyot): ЁЖ — try wrong (2, 2), then retry with right (2, 3)
    fireEvent.click(screen.getByRole('button', { name: '2' }))
    fireEvent.click(screen.getByRole('button', { name: '2' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/Yana bir oz\./i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Qayta urinish/i }))

    fireEvent.click(screen.getByRole('button', { name: '2' }))
    fireEvent.click(screen.getByRole('button', { name: '3' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Act 2 (Qoida): Rule card
    expect(screen.getByText('QOIDA')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Act 3 (Amaliyot 1): КОНЬ (4 letters, 3 sounds)
    fireEvent.click(screen.getByRole('button', { name: '4' }))
    fireEvent.click(screen.getByRole('button', { name: '3' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Act 3 (Amaliyot 2): blank_fill ДУБ → [дуп]
    fireEvent.click(screen.getByRole('button', { name: 'п' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(onStartPractice).toHaveBeenCalledTimes(1)
  })

  it('runs order_slots, grid_toggle, and number_line widget engines through BrilliantInteractiveEngine', () => {
    const onClose = vi.fn()
    const onStartPractice = vi.fn()
    render(
      <BrilliantInteractiveEngine
        spec={{
          id: 'widget-engines-smoke',
          steps: [
            {
              kind: 'order_slots',
              id: 'order-1',
              act: 'discovery',
              prompt: { uz: 'Kodni tartib bilan tering', ru: 'Соберите код по порядку' },
              clues: [
                { uz: '1 raqami 3 va 4 dan oldin.', ru: '1 перед 3 и 4.' },
                { uz: '2 raqami 4 dan keyin.', ru: '2 после 4.' },
                { uz: '3 raqami 2 dan keyin.', ru: '3 после 2.' },
              ],
              tiles: [
                { id: '1', label: '1' },
                { id: '2', label: '2' },
                { id: '3', label: '3' },
                { id: '4', label: '4' },
              ],
              correctOrder: ['1', '4', '2', '3'],
              whyTitle: { uz: 'To‘g‘ri tartib!', ru: 'Верный порядок!' },
              why: { uz: '1 → 4 → 2 → 3 barcha shartlarga mos.', ru: '1 → 4 → 2 → 3 подходит под все условия.' },
            },
            {
              kind: 'grid_toggle',
              id: 'grid-1',
              act: 'practice',
              prompt: { uz: 'Jinsni belgilang', ru: 'Отметьте род' },
              mode: 'single_per_row',
              rows: [
                { id: 'dom', label: { uz: 'дом', ru: 'дом' } },
                { id: 'kniga', label: { uz: 'книга', ru: 'книга' } },
              ],
              columns: [
                { id: 'm', label: { uz: 'M.r', ru: 'М.р' } },
                { id: 'f', label: { uz: 'J.r', ru: 'Ж.р' } },
              ],
              correctCells: ['dom:m', 'kniga:f'],
              whyTitle: { uz: 'Aniq!', ru: 'Точно!' },
              why: { uz: 'дом — erkak, книга — ayol jinsi.', ru: 'дом — мужской, книга — женский род.' },
            },
            {
              kind: 'number_line',
              id: 'numline-1',
              act: 'practice',
              prompt: { uz: 'Urg‘uli bo‘g‘inni tanlang', ru: 'Выберите ударный слог' },
              stops: [
                { value: '1', title: 'МÓ-ло-ко' },
                { value: '2', title: 'мо-ЛÓ-ко' },
                { value: '3', title: 'мо-ло-КÓ' },
              ],
              initialIndex: 0,
              correctIndex: 2,
              whyTitle: { uz: 'Zo‘r!', ru: 'Отлично!' },
              why: { uz: 'Молоко so‘zida urg‘u 3-bo‘g‘inda.', ru: 'В слове молоко ударение на 3-й слог.' },
            },
          ],
        }}
        onClose={onClose}
        onStartPractice={onStartPractice}
      />,
    )

    // 1. order_slots: wrong order (1, 2, 3, 4) -> retry -> right order (1, 4, 2, 3)
    fireEvent.click(screen.getByRole('button', { name: '1' }))
    fireEvent.click(screen.getByRole('button', { name: '2' }))
    fireEvent.click(screen.getByRole('button', { name: '3' }))
    fireEvent.click(screen.getByRole('button', { name: '4' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/Yana bir oz\./i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Qayta urinish/i }))

    fireEvent.click(screen.getByRole('button', { name: '1' }))
    fireEvent.click(screen.getByRole('button', { name: '4' }))
    fireEvent.click(screen.getByRole('button', { name: '2' }))
    fireEvent.click(screen.getByRole('button', { name: '3' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 2. grid_toggle: select dom -> M.r and kniga -> J.r
    fireEvent.click(screen.getByRole('button', { name: 'дом — M.r' }))
    fireEvent.click(screen.getByRole('button', { name: 'книга — J.r' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 3. number_line: pick stop '3'
    fireEvent.click(screen.getAllByRole('button', { name: '3' })[0])
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(onStartPractice).toHaveBeenCalledTimes(1)
  })

  it('tracks live clue satisfaction in order_slots and sets evaluation attributes on widget stage', () => {
    const onClose = vi.fn()
    const onStartPractice = vi.fn()
    render(
      <BrilliantInteractiveEngine
        spec={{
          id: 'order-live-clue-smoke',
          steps: [
            {
              kind: 'order_slots',
              id: 'order-clue-1',
              act: 'discovery',
              prompt: { uz: 'Kodni tekshiring', ru: 'Проверьте код' },
              clues: [
                {
                  text: { uz: 'Birinchi raqam 1 bo‘lsin', ru: 'Первая цифра — 1' },
                  check: (slots) => slots[0] === '1',
                },
                {
                  text: { uz: 'Ikkinchi raqam 2 bo‘lsin', ru: 'Вторая цифра — 2' },
                  check: (slots) => slots[1] === '2',
                },
              ],
              tiles: [
                { id: '1', label: '1' },
                { id: '2', label: '2' },
              ],
              correctOrder: ['1', '2'],
              whyTitle: { uz: 'To‘g‘ri!', ru: 'Верно!' },
              why: { uz: '1 va 2 joyida.', ru: '1 и 2 на месте.' },
            },
          ],
        }}
        onClose={onClose}
        onStartPractice={onStartPractice}
      />,
    )

    const stage = document.querySelector('.brilliant-widget-stage')
    expect(stage).toBeTruthy()
    expect(stage?.getAttribute('data-evaluation')).toBeNull()

    // Place 2 then 1 (wrong order)
    fireEvent.click(screen.getByRole('button', { name: '2' }))
    fireEvent.click(screen.getByRole('button', { name: '1' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(stage?.getAttribute('data-evaluation')).toBe('wrong')
    fireEvent.click(screen.getByRole('button', { name: /Qayta urinish/i }))

    // Place 1 then 2 (first clue morphs to emerald check immediately)
    fireEvent.click(screen.getByRole('button', { name: '1' }))
    const clueRow = screen.getByText('Birinchi raqam 1 bo‘lsin').previousElementSibling
    expect(clueRow?.className).toContain('text-[#29cc57]')

    fireEvent.click(screen.getByRole('button', { name: '2' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(stage?.getAttribute('data-evaluation')).toBe('correct')
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(onStartPractice).toHaveBeenCalledTimes(1)
  })

  it('completes all 5 Brilliant site widget engines end-to-end through BrilliantInteractiveEngine', () => {
    const onClose = vi.fn()
    const onStartPractice = vi.fn()
    render(
      <BrilliantInteractiveEngine
        spec={{
          id: 'site-widgets-e2e',
          steps: [
            {
              kind: 'choice_cards',
              id: 'cc-1',
              act: 'discovery',
              mode: 'multi',
              columns: 2,
              prompt: { uz: 'Unli harflarni tanlang', ru: 'Выберите гласные' },
              options: [
                { id: 'a', label: { uz: 'А', ru: 'А' } },
                { id: 'b', label: { uz: 'Б', ru: 'Б' } },
                { id: 'o', label: { uz: 'О', ru: 'О' } },
              ],
              correctIds: ['a', 'o'],
              whyTitle: { uz: 'To‘g‘ri!', ru: 'Верно!' },
              why: { uz: 'А va О — unli tovushlar.', ru: 'А и О — гласные.' },
            },
            {
              kind: 'keypad_input',
              id: 'kp-1',
              act: 'rule',
              prompt: { uz: 'Nechta tovush bor?', ru: 'Сколько звуков?' },
              expressionBefore: 'ДОМ =',
              expressionAfter: 'tovush',
              correctAnswer: '3',
              whyTitle: { uz: 'Aniq!', ru: 'Точно!' },
              why: { uz: 'Д-О-М = 3 ta tovush.', ru: 'Д-О-М = 3 звука.' },
            },
            {
              kind: 'graph_nodes',
              id: 'gn-1',
              act: 'practice',
              mode: 'single',
              prompt: { uz: 'Markaz tugunni tanlang', ru: 'Выберите центр' },
              nodes: [
                { id: 'n1', x: 80, y: 110, label: 'A' },
                { id: 'n2', x: 170, y: 110, label: 'B' },
              ],
              edges: [{ from: 'n1', to: 'n2', directed: true }],
              correctNodeIds: ['n2'],
              whyTitle: { uz: 'Zo‘r!', ru: 'Отлично!' },
              why: { uz: 'B tugun maqsad tuguni.', ru: 'Узел B — целевой.' },
            },
            {
              kind: 'code_blocks',
              id: 'cb-1',
              act: 'practice',
              prompt: { uz: 'Algoritmni tering', ru: 'Соберите алгоритм' },
              blocks: [
                { id: 'step1', code: 'let x = 2' },
                { id: 'step2', code: 'return x * 3', indent: 1 },
              ],
              correctOrder: ['step1', 'step2'],
              whyTitle: { uz: 'To‘g‘ri!', ru: 'Верно!' },
              why: { uz: 'Avval qiymat beriladi, keyin qaytariladi.', ru: 'Сначала присваивание, затем возврат.' },
            },
            {
              kind: 'balance_scale',
              id: 'bs-1',
              act: 'practice',
              prompt: { uz: 'Tarozini tenglang', ru: 'Уравновесьте весы' },
              fixedRightWeight: 5,
              chips: [
                { id: 'c2', label: '2', weight: 2 },
                { id: 'c3', label: '3', weight: 3 },
              ],
              goal: { kind: 'balance' },
              whyTitle: { uz: 'Muvozanat!', ru: 'Баланс!' },
              why: { uz: '2 + 3 = 5, ikki palla teng.', ru: '2 + 3 = 5, обе чаши равны.' },
            },
          ],
        }}
        onClose={onClose}
        onStartPractice={onStartPractice}
      />,
    )

    // 1. choice_cards: wrong selection -> retry -> right selection
    fireEvent.click(screen.getByRole('button', { name: 'Б' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/Yana bir oz\./i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Qayta urinish/i }))

    fireEvent.click(screen.getByRole('button', { name: 'А' }))
    fireEvent.click(screen.getByRole('button', { name: 'О' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 2. keypad_input: tap 2 -> delete -> tap 3
    fireEvent.click(screen.getByRole('button', { name: '2' }))
    fireEvent.click(screen.getByRole('button', { name: 'O‘chirish' }))
    fireEvent.click(screen.getByRole('button', { name: '3' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 3. graph_nodes: select node B
    fireEvent.click(screen.getByRole('button', { name: 'B' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 4. code_blocks: tap step1 then step2
    fireEvent.click(screen.getByRole('button', { name: 'let x = 2' }))
    fireEvent.click(screen.getByRole('button', { name: 'return x * 3' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 5. balance_scale: left pan is active by default, place 2 and 3 to balance 5
    fireEvent.click(screen.getByRole('button', { name: '2' }))
    fireEvent.click(screen.getByRole('button', { name: '3' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(onStartPractice).toHaveBeenCalledTimes(1)
  })

  it('completes all 7 Brilliant STEM widget engines end-to-end through BrilliantInteractiveEngine', () => {
    const onClose = vi.fn()
    const onStartPractice = vi.fn()
    render(
      <BrilliantInteractiveEngine
        spec={{
          id: 'stem-widgets-e2e',
          steps: [
            {
              kind: 'coordinate_plane',
              id: 'cp-1',
              min: -2,
              max: 2,
              prompt: { uz: '(1, 1) nuqtani belgilang', ru: 'Отметьте (1, 1)' },
              correctPoints: ['1,1'],
              whyTitle: { uz: 'OK', ru: 'OK' },
              why: { uz: 'OK', ru: 'OK' },
            },
            {
              kind: 'fraction_bar',
              id: 'fb-1',
              denominator: 4,
              prompt: { uz: '2/4 bo‘yang', ru: 'Закрасьте 2/4' },
              correctNumerator: 2,
              whyTitle: { uz: 'OK', ru: 'OK' },
              why: { uz: 'OK', ru: 'OK' },
            },
            {
              kind: 'venn_diagram',
              id: 'vd-1',
              prompt: { uz: 'Kesishmani tanlang', ru: 'Выберите пересечение' },
              leftLabel: { uz: 'A', ru: 'A' },
              rightLabel: { uz: 'B', ru: 'B' },
              correctRegions: ['both'],
              whyTitle: { uz: 'OK', ru: 'OK' },
              why: { uz: 'OK', ru: 'OK' },
            },
            {
              kind: 'logic_circuit',
              id: 'lc-1',
              gate: 'AND',
              targetOutput: 1,
              prompt: { uz: 'Chiqishni 1 qiling', ru: 'Сделайте выход 1' },
              inputs: [
                { id: 'a', label: 'A', initial: 0 },
                { id: 'b', label: 'B', initial: 1 },
              ],
              whyTitle: { uz: 'OK', ru: 'OK' },
              why: { uz: 'OK', ru: 'OK' },
            },
            {
              kind: 'bar_chart',
              id: 'bc-1',
              maxValue: 4,
              prompt: { uz: 'A=2 qiling', ru: 'Сделайте A=2' },
              bars: [{ id: 'a', label: 'A', initial: 1 }],
              correctValues: { a: 2 },
              whyTitle: { uz: 'OK', ru: 'OK' },
              why: { uz: 'OK', ru: 'OK' },
            },
            {
              kind: 'angle_dial',
              id: 'ad-1',
              initialAngle: 30,
              correctAngle: 90,
              prompt: { uz: '90 gradus', ru: '90 градусов' },
              whyTitle: { uz: 'OK', ru: 'OK' },
              why: { uz: 'OK', ru: 'OK' },
            },
            {
              kind: 'equation_builder',
              id: 'eb-1',
              prompt: { uz: 'x + 1 yig‘ing', ru: 'Соберите x + 1' },
              tokens: ['x', '+', '1'],
              correctTokens: ['x', '+', '1'],
              whyTitle: { uz: 'OK', ru: 'OK' },
              why: { uz: 'OK', ru: 'OK' },
            },
          ],
        }}
        onClose={onClose}
        onStartPractice={onStartPractice}
      />,
    )

    // 1. coordinate_plane
    fireEvent.click(screen.getByRole('button', { name: '(1, 1)' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 2. fraction_bar
    fireEvent.click(screen.getByRole('button', { name: '1/4' }))
    fireEvent.click(screen.getByRole('button', { name: '2/4' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 3. venn_diagram
    fireEvent.click(screen.getByRole('button', { name: 'A ∩ B' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 4. logic_circuit (toggle A from 0 -> 1)
    fireEvent.click(screen.getByRole('button', { name: 'A: 0' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 5. bar_chart (increment A from 1 -> 2)
    fireEvent.click(screen.getByRole('button', { name: 'A +' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 6. angle_dial (click 90° preset)
    fireEvent.click(screen.getByRole('button', { name: '90°' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 7. equation_builder
    fireEvent.click(screen.getByRole('button', { name: 'x' }))
    fireEvent.click(screen.getByRole('button', { name: '+' }))
    fireEvent.click(screen.getByRole('button', { name: '1' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(onStartPractice).toHaveBeenCalledTimes(1)
  })

  it('completes all 6 Brilliant course widget engines end-to-end through BrilliantInteractiveEngine', () => {
    const onClose = vi.fn()
    const onStartPractice = vi.fn()
    render(
      <BrilliantInteractiveEngine
        spec={{
          id: 'course-widgets-e2e',
          steps: [
            {
              kind: 'probability_sim',
              id: 'ps-1',
              prompt: { uz: 'Ehtimollik', ru: 'Вероятность' },
              outcomes: [
                { id: 'h', label: 'Gerb', weight: 1 },
                { id: 't', label: 'Raqam', weight: 1 },
              ],
              options: [
                { id: '50', label: { uz: '50%', ru: '50%' } },
                { id: '25', label: { uz: '25%', ru: '25%' } },
              ],
              correctOptionId: '50',
              minTrials: 1,
              whyTitle: { uz: 'OK', ru: 'OK' },
              why: { uz: 'OK', ru: 'OK' },
            },
            {
              kind: 'vector_plane',
              id: 'vp-1',
              prompt: { uz: '(2, 1) qiling', ru: 'Сделайте (2, 1)' },
              initialVector: { dx: 1, dy: 0 },
              correctVector: { dx: 2, dy: 1 },
              whyTitle: { uz: 'OK', ru: 'OK' },
              why: { uz: 'OK', ru: 'OK' },
            },
            {
              kind: 'matrix_input',
              id: 'mi-1',
              prompt: { uz: 'Jadvalni to‘ldiring', ru: 'Заполните таблицу' },
              rows: 1,
              cols: 2,
              fixedCells: { '0:0': '1' },
              palette: ['0', '1'],
              correctCells: { '0:1': '1' },
              whyTitle: { uz: 'OK', ru: 'OK' },
              why: { uz: 'OK', ru: 'OK' },
            },
            {
              kind: 'binary_bits',
              id: 'bb-1',
              bitCount: 4,
              targetDecimal: 5,
              prompt: { uz: '5 sonini yig‘ing', ru: 'Соберите 5' },
              whyTitle: { uz: 'OK', ru: 'OK' },
              why: { uz: 'OK', ru: 'OK' },
            },
            {
              kind: 'token_weights',
              id: 'tw-1',
              contextText: 'Salom',
              prompt: { uz: 'Keyingi token', ru: 'Следующий токен' },
              candidates: [
                { id: 'a', token: 'dunyo', probability: 80 },
                { id: 'b', token: 'qalam', probability: 20 },
              ],
              correctId: 'a',
              whyTitle: { uz: 'OK', ru: 'OK' },
              why: { uz: 'OK', ru: 'OK' },
            },
            {
              kind: 'shape_area',
              id: 'sa-1',
              shape: 'rectangle',
              initialWidth: 2,
              initialHeight: 2,
              targetArea: 6,
              prompt: { uz: 'Yuza 6', ru: 'Площадь 6' },
              whyTitle: { uz: 'OK', ru: 'OK' },
              why: { uz: 'OK', ru: 'OK' },
            },
          ],
        }}
        onClose={onClose}
        onStartPractice={onStartPractice}
      />,
    )

    // 1. probability_sim
    fireEvent.click(screen.getByRole('button', { name: '+1×' }))
    fireEvent.click(screen.getByRole('button', { name: '50%' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 2. vector_plane (1,0) -> x+ -> y+ => (2,1)
    fireEvent.click(screen.getByRole('button', { name: 'x +' }))
    fireEvent.click(screen.getByRole('button', { name: 'y +' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 3. matrix_input (fill cell 0:1 with '1')
    fireEvent.click(screen.getByRole('button', { name: '1' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 4. binary_bits (4 + 1 = 5)
    fireEvent.click(screen.getByRole('button', { name: 'bit-4' }))
    fireEvent.click(screen.getByRole('button', { name: 'bit-1' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 5. token_weights
    fireEvent.click(screen.getByRole('button', { name: /dunyo/i }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 6. shape_area (2x2 -> width+ => 3x2 = 6)
    fireEvent.click(screen.getByRole('button', { name: 'width +' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(onStartPractice).toHaveBeenCalledTimes(1)
  })

  it('renders all 25 new Brilliant catalog widget engines and evaluates key flows end-to-end', () => {
    expect(CATALOG_WIDGET_DEMOS).toHaveLength(25)

    // Verify every single one of the 25 catalog engines mounts cleanly
    for (const demo of CATALOG_WIDGET_DEMOS) {
      const { unmount } = render(
        <BrilliantInteractiveEngine
          spec={{ id: `smoke-${demo.id}`, steps: [demo.step] }}
          onClose={vi.fn()}
          onStartPractice={vi.fn()}
        />,
      )
      expect(screen.getByRole('button', { name: /Tekshirish/i })).toBeTruthy()
      unmount()
    }

    // End-to-end check on 3 interactive catalog engines: complex_plane, python_tracer, steppable_explanation
    const onStartPractice = vi.fn()
    const complexDemo = CATALOG_WIDGET_DEMOS.find((d) => d.id === 'complex_plane')!
    const pythonDemo = CATALOG_WIDGET_DEMOS.find((d) => d.id === 'python_tracer')!
    const steppableDemo = CATALOG_WIDGET_DEMOS.find((d) => d.id === 'steppable_explanation')!

    render(
      <BrilliantInteractiveEngine
        spec={{
          id: 'catalog-e2e',
          steps: [complexDemo.step, pythonDemo.step, steppableDemo.step],
        }}
        onClose={vi.fn()}
        onStartPractice={onStartPractice}
      />,
    )

    // 1. complex_plane: multiply by i once
    fireEvent.click(screen.getByRole('button', { name: /× i/i }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 2. python_tracer: select 14
    fireEvent.click(screen.getByRole('button', { name: '14' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 3. steppable_explanation: click Next twice to reach step 3/3
    fireEvent.click(screen.getByRole('button', { name: /Keyingi/i }))
    fireEvent.click(screen.getByRole('button', { name: /Keyingi/i }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(onStartPractice).toHaveBeenCalledTimes(1)
  })

  it('runs truth_toggle deduction cards through BrilliantInteractiveEngine with retry and pass', () => {
    const onClose = vi.fn()
    const onStartPractice = vi.fn()
    render(
      <BrilliantInteractiveEngine
        spec={{
          id: 'truth-toggle-smoke',
          steps: [
            {
              kind: 'truth_toggle',
              id: 'truth-1',
              act: 'discovery',
              prompt: { uz: 'Kim rost gapiryapti?', ru: 'Кто говорит правду?' },
              cards: [
                {
                  id: 'ali',
                  speaker: { uz: 'Ali', ru: 'Али' },
                  statement: { uz: 'Ikkalamiz ham yolg‘onchimiz.', ru: 'Мы оба лжём.' },
                  correct: false,
                },
                {
                  id: 'vali',
                  speaker: { uz: 'Vali', ru: 'Вали' },
                  statement: { uz: 'Ali yolg‘on gapiryapti.', ru: 'Али лжёт.' },
                  correct: true,
                },
              ],
              whyTitle: { uz: 'To‘g‘ri!', ru: 'Верно!' },
              why: { uz: 'Ali yolg‘onchi, Vali rostgo‘y.', ru: 'Али лжёт, Вали прав.' },
            },
          ],
        }}
        onClose={onClose}
        onStartPractice={onStartPractice}
      />,
    )

    // Wrong combination first
    fireEvent.click(screen.getByRole('button', { name: 'Ali: Rost' }))
    fireEvent.click(screen.getByRole('button', { name: 'Vali: Yolg‘on' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/Yana bir oz\./i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Qayta urinish/i }))

    // Right combination
    fireEvent.click(screen.getByRole('button', { name: 'Ali: Yolg‘on' }))
    fireEvent.click(screen.getByRole('button', { name: 'Vali: Rost' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(onStartPractice).toHaveBeenCalledTimes(1)
  })
})
