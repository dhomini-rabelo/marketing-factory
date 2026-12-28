import { act, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderRedditPage } from '@/pages/reddit/__tests__/utils/render-reddit-page'
import { buildResearchRoutes } from '@/pages/reddit/__tests__/utils/research-fixture'

const SECTION_HEIGHT = 1000
const VIEWPORT_HEIGHT = 700
const SECTION_IDS = ['sintese', 'p01', 'p03', 'cobertura', 'apendices']
const PAGE_HEIGHT = SECTION_HEIGHT * SECTION_IDS.length

function scrollTo(position: number) {
  vi.stubGlobal('scrollY', position)
  act(() => {
    fireEvent.scroll(window)
  })
}

async function renderResearch(hash = '') {
  vi.stubGlobal('innerHeight', VIEWPORT_HEIGHT)
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(PAGE_HEIGHT)
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function getRect(this: Element) {
    const top = SECTION_IDS.indexOf(this.id) * SECTION_HEIGHT - window.scrollY
    return new DOMRect(0, top, 0, SECTION_HEIGHT)
  })
  Element.prototype.scrollIntoView = vi.fn(function scrollIntoView(this: Element) {
    scrollTo(Math.min(SECTION_IDS.indexOf(this.id) * SECTION_HEIGHT, PAGE_HEIGHT - VIEWPORT_HEIGHT))
  })
  const view = renderRedditPage(buildResearchRoutes(), `/pesquisa-avancada${hash}`)
  await screen.findByRole('region', { name: 'Síntese do mercado' })
  const bar = within(screen.getByRole('navigation', { name: 'Capítulos da pesquisa' }))
  const currentName = () => bar.getAllByRole('link').filter((link) => link.hasAttribute('aria-current'))

  return { ...view, bar, currentName }
}

describe('Reddit section bar', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should mark the section in view while scrolling', async () => {
    const view = await renderResearch()
    expect(view.currentName().map((link) => link.textContent)).toEqual(['Síntese'])

    scrollTo(SECTION_HEIGHT * 2 + 10)

    expect(view.currentName().map((link) => link.textContent)).toEqual(['Concorrentes'])

    scrollTo(SECTION_HEIGHT - 10)

    expect(view.currentName().map((link) => link.textContent)).toEqual(['Público'])
  })

  it('should mark the last section at the end of the page', async () => {
    const view = await renderResearch()

    scrollTo(PAGE_HEIGHT - VIEWPORT_HEIGHT)

    expect(view.currentName().map((link) => link.textContent)).toEqual(['Apêndices'])
  })

  it('should open on the part named in the address, marked and focused', async () => {
    const view = await renderResearch('#cobertura')

    expect(view.currentName().map((link) => link.textContent)).toEqual(['Cobertura'])
    expect(document.getElementById('cobertura')).toHaveFocus()
    expect(Element.prototype.scrollIntoView).toHaveBeenLastCalledWith({ behavior: 'instant', block: 'start' })
  })

  it('should scroll to the clicked section and mark it', async () => {
    const view = await renderResearch()

    await view.user.click(view.bar.getByRole('link', { name: 'Cobertura' }))

    expect(view.currentName().map((link) => link.textContent)).toEqual(['Cobertura'])

    await view.user.click(view.bar.getByRole('link', { name: 'Público' }))

    expect(view.currentName().map((link) => link.textContent)).toEqual(['Público'])
  })

  it('should take the focus to the clicked section', async () => {
    const view = await renderResearch()

    await view.user.click(view.bar.getByRole('link', { name: 'Público' }))

    expect(document.getElementById('p01')).toHaveFocus()
  })

  it('should mark the coverage and focus it from the unanswered count', async () => {
    const view = await renderResearch()

    await view.user.click(screen.getByRole('link', { name: '2 sem resposta' }))

    expect(view.currentName().map((link) => link.textContent)).toEqual(['Cobertura'])
    expect(document.getElementById('cobertura')).toHaveFocus()
  })
})
