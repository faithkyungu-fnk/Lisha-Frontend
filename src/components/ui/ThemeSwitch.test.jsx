import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ThemeSwitch from './ThemeSwitch'

// The test browser has no startViewTransition, like an older phone.
describe('ThemeSwitch', () => {
  it.each([
    [false, 'Use dark theme'],
    [true, 'Use light theme'],
  ])('when dark is %s, the button says "%s" and changes it', (dark, label) => {
    const onChange = vi.fn()
    render(<ThemeSwitch dark={dark} onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: label }))
    expect(onChange).toHaveBeenCalledOnce()
  })
})
