import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { UseLinkedinAnalysisDataResult } from '@/layout/hooks/api/use-linkedin-analysis-data'
import { AnalysisSection } from '@/pages/channel/linkedin/components/analysis/analysis-section'
import { AnalysisTopNav } from '@/pages/channel/linkedin/components/analysis/analysis-top-nav'
import { buildAnalysis } from '@/pages/channel/linkedin/utils/__tests__/analysis-factory'

const ANALYSIS: UseLinkedinAnalysisDataResult = {
  state: { data: buildAnalysis(), isLoading: false, isFetching: false, isFetched: true, isError: false, error: null, isNotSaved: false },
  actions: { refetch: vi.fn() } as unknown as UseLinkedinAnalysisDataResult['actions'],
}

describe('AnalysisNav', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })

  it('moves the focus to the part and marks it in the chapter bar', async () => {
    const user = userEvent.setup()
    render(
      <>
        <AnalysisTopNav analysis={ANALYSIS} />
        <AnalysisSection analysis={ANALYSIS} approvedCount={2} latestCollectedAt={null} />
      </>,
    )
    const shortcuts = within(screen.getByRole('navigation', { name: 'Partes da análise' }))
    const chapterBar = within(screen.getByRole('navigation', { name: 'Capítulos da pesquisa' }))

    await user.click(shortcuts.getByRole('button', { name: 'Recomendação' }))

    expect(document.getElementById('recomendacao')).toHaveFocus()
    expect(chapterBar.getByRole('button', { name: 'Recomendação' })).toHaveAttribute('aria-current', 'true')
  })
})
