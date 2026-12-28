import { fireEvent, renderHook } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useScrollToHash } from '@/layout/hooks/use-scroll-to-hash'
import { announceSectionJump } from '@/layout/utils/section-jump'

const SECTION_ID = 'parte'
const OPENING_SCROLL = { behavior: 'instant', block: 'start' }

const resizeListeners = new Set<() => void>()
const scrollIntoView = vi.fn()

class ResizeObserverDouble {
  private readonly listener: () => void

  constructor(listener: () => void) {
    this.listener = listener
  }

  observe() {
    resizeListeners.add(this.listener)
  }

  disconnect() {
    resizeListeners.delete(this.listener)
  }
}

function resizePage() {
  resizeListeners.forEach((listener) => listener())
}

function openAtSection() {
  const view = renderHook(() => useScrollToHash(), {
    wrapper: ({ children }) => <MemoryRouter initialEntries={[`/pesquisa#${SECTION_ID}`]}>{children}</MemoryRouter>,
  })
  scrollIntoView.mockClear()

  return view
}

describe('useScrollToHash', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', ResizeObserverDouble)
    Element.prototype.scrollIntoView = scrollIntoView
    document.body.innerHTML = `<section id="${SECTION_ID}"></section>`
  })

  afterEach(() => {
    resizeListeners.clear()
    scrollIntoView.mockReset()
    document.body.innerHTML = ''
  })

  it('should put the opening section back in place when content arrives and resizes the page', () => {
    openAtSection()

    resizePage()

    expect(scrollIntoView).toHaveBeenCalledWith(OPENING_SCROLL)
  })

  it.each([
    ['turns the wheel', () => fireEvent.wheel(window)],
    ['presses the pointer', () => fireEvent.pointerDown(document.body)],
    ['presses a key', () => fireEvent.keyDown(document.body, { key: 'Enter' })],
    ['clicks without a pointer', () => fireEvent.click(document.body)],
    ['jumps to another section', () => announceSectionJump('outra')],
  ])('should leave the page alone after the reader %s', (_, takeOver) => {
    openAtSection()

    takeOver()
    resizePage()

    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('should stop watching the page when the screen closes', () => {
    const view = openAtSection()

    view.unmount()

    expect(resizeListeners.size).toBe(0)
  })
})
