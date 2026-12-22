import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import OTPInput from '../../../src/features/auth/components/OTPInput'

describe('OTPInput', () => {
  it('sets one-time-code autocomplete and full maxLength only on the first box', () => {
    const { container } = render(<OTPInput value="" onChange={vi.fn()} />)
    const inputs = Array.from(container.querySelectorAll('input'))

    expect(inputs).toHaveLength(6)
    expect(inputs[0]).toHaveAttribute('autocomplete', 'one-time-code')
    expect(inputs[0]).toHaveAttribute('maxlength', '6')

    for (let i = 1; i < inputs.length; i++) {
      expect(inputs[i]).toHaveAttribute('autocomplete', 'off')
      expect(inputs[i]).toHaveAttribute('maxlength', '1')
    }
  })

  it('distributes a full multi-digit SMS autofill code entered into the first box', () => {
    const onChange = vi.fn()
    const { container } = render(<OTPInput value="" onChange={onChange} />)
    const inputs = Array.from(container.querySelectorAll('input'))

    fireEvent.change(inputs[0], { target: { value: '482910' } })

    expect(onChange).toHaveBeenCalledWith('482910')
  })

  it('handles single-digit typing and advances focus', () => {
    const onChange = vi.fn()
    const { container } = render(<OTPInput value="" onChange={onChange} />)
    const inputs = Array.from(container.querySelectorAll('input'))

    fireEvent.change(inputs[0], { target: { value: '7' } })

    expect(onChange).toHaveBeenCalledWith('7')
    expect(document.activeElement).toBe(inputs[1])
  })
})
