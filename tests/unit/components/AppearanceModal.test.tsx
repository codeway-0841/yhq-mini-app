import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import AppearanceModal from '@/shared/components/AppearanceModal'
import { useAppStore } from '@/shared/store/useAppStore'

describe('AppearanceModal', () => {
  beforeEach(() => {
    useAppStore.setState((state) => ({
      ...state,
      accent: 'kiwi',
      tariff: 'free',
      ownedItems: [],
      settings: {
        ...state.settings,
        language: 'uz',
        theme: 'dark',
        chartStyle: 'line',
        appIcon: 'default',
      },
    }))
  })

  it('4 ta tab (Mavzu, Aksent, Ikonka, Grafik) va ko\'rinadigan sarlavhani chiqaradi', () => {
    const onClose = vi.fn()
    render(<AppearanceModal onClose={onClose} />)

    expect(screen.getByRole('heading', { name: "Tashqi ko'rinish" })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Mavzu' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Aksent' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Ikonka' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Grafik' })).toBeInTheDocument()

    // Theme tab: System / Light / Dark
    const systemBtn = screen.getByRole('button', { name: 'Tizim' })
    fireEvent.click(systemBtn)
    expect(useAppStore.getState().settings.theme).toBe('system')
    expect(systemBtn).toHaveAttribute('aria-pressed', 'true')

    // Chart tab: Line / Bars
    fireEvent.click(screen.getByRole('tab', { name: 'Grafik' }))
    const barsBtn = screen.getByRole('button', { name: 'Ustunli' })
    fireEvent.click(barsBtn)
    expect(useAppStore.getState().settings.chartStyle).toBe('bars')

    // Accent tab: 4 simple accent colors (Black, Blue, Green, Orange)
    fireEvent.click(screen.getByRole('tab', { name: 'Aksent' }))
    const greenBtn = screen.getByRole('button', { name: 'Yashil' })
    fireEvent.click(greenBtn)
    expect(useAppStore.getState().settings.accentColor).toBe('green')
    expect(greenBtn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Qora' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: "Ko'k" })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: "To'q sariq" })).toBeInTheDocument()

    // Icons tab
    fireEvent.click(screen.getByRole('tab', { name: 'Ikonka' }))
    expect(screen.getByText('Royal Blue')).toBeInTheDocument()
  })
})
