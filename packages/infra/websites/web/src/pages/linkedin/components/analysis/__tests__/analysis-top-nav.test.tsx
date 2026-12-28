import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { UseLinkedinAnalysisDataResult } from '@/layout/hooks/api/use-linkedin-analysis-data'
import { AnalysisTopNav } from '@/pages/linkedin/components/analysis/analysis-top-nav'
import { buildAnalysis } from '@/pages/linkedin/utils/__tests__/analysis-factory'

type StateOverrides = Partial<UseLinkedinAnalysisDataResult['state']>

function buildResult(overrides: StateOverrides = {}): UseLinkedinAnalysisDataResult {
  return {
    state: { data: undefined, isLoading: false, isFetching: false, isFetched: true, isError: false, error: null, isNotSaved: false, ...overrides },
    actions: { refetch: vi.fn() } as unknown as UseLinkedinAnalysisDataResult['actions'],
  }
}

function mountParts(tops: Record<string, number>) {
  return Object.entries(tops).map(([id, top]) => {
    const element = document.createElement('div')
    element.id = id
    element.scrollIntoView = vi.fn()
    element.getBoundingClientRect = () => ({ top, height: 400 }) as DOMRect
    document.body.appendChild(element)
    return element
  })
}

function scrollTo(tops: Record<string, number>) {
  for (const [id, top] of Object.entries(tops)) {
    const element = document.getElementById(id) as HTMLElement
    element.getBoundingClientRect = () => ({ top, height: 400 }) as DOMRect
  }
  act(() => {
    window.dispatchEvent(new Event('scroll'))
  })
}

function renderBar(overrides: StateOverrides) {
  render(<AnalysisTopNav analysis={buildResult(overrides)} />)
}

const NAVIGATION_NAME = 'Capítulos da pesquisa'

describe('AnalysisTopNav', () => {
  beforeEach(() => {
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(5000)
  })

  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('lists one item per analysis part that exists', () => {
    renderBar({ data: buildAnalysis() })

    const labels = within(screen.getByRole('navigation', { name: NAVIGATION_NAME }))
      .getAllByRole('button')
      .map((button) => button.textContent)
    expect(labels).toEqual(expect.arrayContaining(['Resumo', 'Entre concorrentes', 'Recomendação']))
  })

  it.each([
    ['loading', { isLoading: true }],
    ['error', { isError: true, data: buildAnalysis() }],
    ['not saved', { isNotSaved: true }],
    ['no data', {}],
  ])('stays hidden while %s', (_label, overrides) => {
    renderBar(overrides)

    expect(screen.queryByRole('navigation', { name: NAVIGATION_NAME })).not.toBeInTheDocument()
  })

  it('marks the part that passed the top of the page as current while scrolling', () => {
    mountParts({ resumo: 0, 'entre-concorrentes': 800, recomendacao: 1600 })
    renderBar({ data: buildAnalysis() })
    expect(screen.getByRole('button', { name: 'Resumo' })).toHaveAttribute('aria-current', 'true')

    scrollTo({ resumo: -900, 'entre-concorrentes': -100, recomendacao: 700 })

    expect(screen.getByRole('button', { name: 'Entre concorrentes' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('button', { name: 'Resumo' })).not.toHaveAttribute('aria-current')
  })

  it('scrolls to the part when the item is clicked', async () => {
    const user = userEvent.setup()
    const [, , recommendation] = mountParts({ resumo: 0, 'entre-concorrentes': 800, recomendacao: 1600 })
    renderBar({ data: buildAnalysis() })

    await user.click(screen.getByRole('button', { name: 'Recomendação' }))

    expect(recommendation.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
  })

  it('moves the focus to the part when the item is clicked', async () => {
    const user = userEvent.setup()
    const [, , recommendation] = mountParts({ resumo: 0, 'entre-concorrentes': 800, recomendacao: 1600 })
    renderBar({ data: buildAnalysis() })

    await user.click(within(screen.getByRole('navigation', { name: NAVIGATION_NAME })).getByRole('button', { name: 'Recomendação' }))

    expect(recommendation).toHaveFocus()
  })

  it('shows beside the parts the date of the collection the analysis was made from', () => {
    renderBar({ data: buildAnalysis({ analyzedAt: '2026-12-10', collectedAt: '2026-12-06T15:20:00-03:00' }) })

    const navigation = screen.getByRole('navigation', { name: NAVIGATION_NAME })
    expect(navigation.parentElement?.querySelector('[data-secao="barra"]')).toHaveTextContent('Coletada em 06/12/2026')
  })
})
