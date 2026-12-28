import { beforeEach, describe, expect, it, vi } from 'vitest'
import { scrollToSection } from '@/layout/utils/scroll-to-section'

const scrollIntoView = vi.fn()

function find(id: string): HTMLDetailsElement {
  return document.getElementById(id) as HTMLDetailsElement
}

beforeEach(() => {
  scrollIntoView.mockClear()
  Element.prototype.scrollIntoView = scrollIntoView
  document.body.innerHTML = `
    <details id="outer">
      <details id="inner">
        <details id="card"><p id="part">parte</p></details>
      </details>
    </details>
    <details id="sibling"></details>
  `
})

describe('scrollToSection', () => {
  it('opens every block around the part before going to it', () => {
    scrollToSection('part')

    expect(find('outer').open).toBe(true)
    expect(find('inner').open).toBe(true)
    expect(find('card').open).toBe(true)
    expect(find('sibling').open).toBe(false)
    expect(scrollIntoView.mock.contexts).toEqual([document.getElementById('part')])
  })

  it('opens the target itself when it is a block, as a topic card of YouTube is', () => {
    scrollToSection('sibling')

    expect(find('sibling').open).toBe(true)
    expect(find('outer').open).toBe(false)
  })

  it('does nothing when the part is not on the page', () => {
    scrollToSection('missing')

    expect(find('outer').open).toBe(false)
    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('takes the focus to the part, making it focusable only when it is not', () => {
    scrollToSection('part')

    const part = document.getElementById('part')
    expect(part).toHaveFocus()
    expect(part).toHaveAttribute('tabindex', '-1')

    part!.setAttribute('tabindex', '0')
    scrollToSection('part')

    expect(part).toHaveAttribute('tabindex', '0')
  })

  it('opens the block that holds a whole chapter, but not one deeper inside', () => {
    document.body.innerHTML = `
      <section id="chapter">
        <details id="block" data-chapter-block><summary>capítulo</summary></details>
        <div><details id="deeper" data-chapter-block></details></div>
      </section>
    `

    scrollToSection('chapter')

    expect(find('block').open).toBe(true)
    expect(find('deeper').open).toBe(false)
  })
})
