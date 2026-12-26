import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ValueBar } from '@/pages/seo/components/seo-tab/value-bar'

function readBarWidth(container: HTMLElement) {
  return container.querySelector<HTMLElement>('.bg-brand\\/70')?.style.width
}

describe('ValueBar', () => {
  it('fills the share of the maximum and writes the label next to the bar', () => {
    const { container, getByText } = render(<ValueBar value={5} max={10} label="5" />)

    expect(readBarWidth(container)).toBe('50%')
    expect(getByText('5')).toBeInTheDocument()
  })

  it('fills the whole bar for the maximum itself', () => {
    const { container } = render(<ValueBar value={10} max={10} />)

    expect(readBarWidth(container)).toBe('100%')
  })

  it('draws an empty bar, never NaN, when the maximum is zero', () => {
    const { container } = render(<ValueBar value={0} max={0} />)

    expect(readBarWidth(container)).toBe('0%')
  })
})
