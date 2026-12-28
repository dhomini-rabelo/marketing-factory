import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ChapterNav } from '@/layout/components/research/chapter-nav'
import { scrollToSection } from '@/layout/utils/scroll-to-section'

const SECTION_HEIGHT = 1000
const VIEWPORT_HEIGHT = 700
const CHAPTERS = [
  { anchor: 'sintese', label: 'Síntese' },
  { anchor: 'procura', label: 'Procura' },
  { anchor: 'compradores', label: 'Compradores' },
  { anchor: 'rivais', label: 'Rivais' },
]
const SECTION_IDS = CHAPTERS.map((chapter) => chapter.anchor)
const PAGE_END = SECTION_HEIGHT * SECTION_IDS.length - VIEWPORT_HEIGHT
const PAGE_EVENTS = ['click', 'keydown', 'pointerdown', 'research:section-jump', 'resize', 'scroll', 'touchmove', 'wheel']

function buildPage(chapters: typeof CHAPTERS, isLinked = false) {
  return (
    <>
      <ChapterNav chapters={chapters} isLinked={isLinked} />
      {SECTION_IDS.map((id) => (
        <section key={id} id={id}>
          conteúdo de {id}
        </section>
      ))}
      <a href="#procura">ver a procura</a>
      <div id="fora">fora dos capítulos</div>
    </>
  )
}

function moveTo(position: number) {
  vi.stubGlobal('scrollY', position)
}

function scrollTo(position: number) {
  moveTo(position)
  fireEvent.scroll(window)
}

function currentChapters(role: 'button' | 'link' = 'button') {
  const nav = screen.getByRole('navigation', { name: 'Capítulos da pesquisa' })
  return within(nav)
    .getAllByRole(role)
    .filter((button) => button.hasAttribute('aria-current'))
    .map((button) => button.textContent)
}

async function chooseBuyersAndScrollToDemand() {
  const user = userEvent.setup()
  const view = render(buildPage(CHAPTERS))
  await user.click(screen.getByRole('button', { name: 'Compradores' }))
  scrollTo(SECTION_HEIGHT)
  expect(currentChapters()).toEqual(['Compradores'])
  return { ...view, user }
}

beforeEach(() => {
  moveTo(0)
  vi.stubGlobal('innerHeight', VIEWPORT_HEIGHT)
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(SECTION_HEIGHT * SECTION_IDS.length)
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function getRect(this: Element) {
    return new DOMRect(0, SECTION_IDS.indexOf(this.id) * SECTION_HEIGHT - window.scrollY, 0, SECTION_HEIGHT)
  })
  Element.prototype.scrollIntoView = vi.fn()
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
})

describe('Chapter bar', () => {
  it('has no right side without content for it', () => {
    render(<ChapterNav chapters={CHAPTERS} />)

    expect(document.querySelector('[data-secao="barra"]')).not.toBeInTheDocument()
  })

  it('shows the given content on the right side', () => {
    render(<ChapterNav chapters={CHAPTERS}>Coletada hoje</ChapterNav>)

    expect(document.querySelector('[data-secao="barra"]')).toHaveTextContent('Coletada hoje')
  })

  it('stops listening to the page once it leaves the screen', () => {
    const added = vi.spyOn(window, 'addEventListener')
    const removed = vi.spyOn(window, 'removeEventListener')
    const view = render(<ChapterNav chapters={CHAPTERS} />)
    const listened = added.mock.calls.filter(([type]) => PAGE_EVENTS.includes(type))

    view.unmount()

    expect(listened.map(([type]) => type).sort()).toEqual(PAGE_EVENTS)
    for (const [type, listener] of listened) expect(removed).toHaveBeenCalledWith(type, listener)
  })

  it('marks the chapter in view when the page is already scrolled', () => {
    moveTo(SECTION_HEIGHT)

    render(buildPage(CHAPTERS))

    expect(currentChapters()).toEqual(['Procura'])
  })

  it('marks the chapter in view again after a resize', () => {
    render(buildPage(CHAPTERS))
    moveTo(SECTION_HEIGHT * 2)

    fireEvent.resize(window)

    expect(currentChapters()).toEqual(['Compradores'])
  })

  it('keeps the chosen chapter when the page reaches its end', async () => {
    const user = userEvent.setup()
    render(buildPage(CHAPTERS))

    await user.click(screen.getByRole('button', { name: 'Compradores' }))
    scrollTo(PAGE_END)

    expect(currentChapters()).toEqual(['Compradores'])
  })

  it('links each chapter to its address and takes the focus to the section when linked', async () => {
    const user = userEvent.setup()
    render(buildPage(CHAPTERS, true))
    const link = screen.getByRole('link', { name: 'Compradores' })
    expect(link).toHaveAttribute('href', '#compradores')

    await user.click(link)
    scrollTo(SECTION_HEIGHT)

    expect(document.getElementById('compradores')).toHaveFocus()
    expect(currentChapters('link')).toEqual(['Compradores'])
    expect(window.location.hash).toBe('')
  })

  it.each([
    ['the wheel', () => fireEvent.wheel(window)],
    ['a touch', () => fireEvent.touchMove(window)],
    ['a scroll key', () => fireEvent.keyDown(window, { key: 'PageUp' })],
    ['the scrollbar', () => fireEvent.pointerDown(document.documentElement)],
  ])('follows the scroll again after %s', async (_gesture, move) => {
    await chooseBuyersAndScrollToDemand()

    move()
    scrollTo(SECTION_HEIGHT)

    expect(currentChapters()).toEqual(['Procura'])
  })

  it('keeps the chosen chapter after a click on the content or a typed letter', async () => {
    await chooseBuyersAndScrollToDemand()

    fireEvent.pointerDown(screen.getByText('conteúdo de procura'))
    fireEvent.keyDown(window, { key: 'a' })
    scrollTo(SECTION_HEIGHT)

    expect(currentChapters()).toEqual(['Compradores'])
  })

  it('marks the chapter reached through a shortcut of the content', async () => {
    await chooseBuyersAndScrollToDemand()

    act(() => scrollToSection('procura'))
    scrollTo(PAGE_END)

    expect(currentChapters()).toEqual(['Procura'])
  })

  it('follows the scroll after a shortcut to something that is not a chapter', async () => {
    await chooseBuyersAndScrollToDemand()

    act(() => scrollToSection('fora'))
    scrollTo(SECTION_HEIGHT)

    expect(currentChapters()).toEqual(['Procura'])
  })

  it('follows the scroll after a plain link to a part of the page', async () => {
    const view = await chooseBuyersAndScrollToDemand()

    await view.user.click(screen.getByRole('link', { name: 'ver a procura' }))
    scrollTo(SECTION_HEIGHT)

    expect(currentChapters()).toEqual(['Procura'])
  })

  it('follows the scroll when the chosen chapter leaves the bar', async () => {
    const view = await chooseBuyersAndScrollToDemand()

    view.rerender(buildPage(CHAPTERS.filter((chapter) => chapter.anchor !== 'compradores')))

    expect(currentChapters()).toEqual(['Procura'])
  })
})
