import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SECTION_JUMP_EVENT } from '@/layout/utils/section-jump'
import { useXFocusTarget } from '@/pages/x/hooks/use-x-focus-target'

vi.mock('@/pages/x/contexts/x-navigation-context', () => ({ useXNavigation: () => ({ focusRequest: 1 }) }))
vi.mock('@/pages/x/hooks/use-x-focus-key', () => ({ useXFocusKey: () => 'post' }))

function Target() {
  const { ref } = useXFocusTarget<HTMLDivElement>('post')
  return (
    <div id="post-1" ref={ref}>
      publicação
    </div>
  )
}

const jumps: string[] = []
const record = (event: Event) => jumps.push((event as CustomEvent<string>).detail)

afterEach(() => {
  window.removeEventListener(SECTION_JUMP_EVENT, record)
})

describe('X focus target', () => {
  it('announces the jump and takes the focus', () => {
    window.addEventListener(SECTION_JUMP_EVENT, record)

    render(<Target />)

    expect(jumps).toEqual(['post-1'])
    expect(screen.getByText('publicação')).toHaveFocus()
  })
})
