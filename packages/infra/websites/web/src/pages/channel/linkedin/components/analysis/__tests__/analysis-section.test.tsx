import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { UseLinkedinAnalysisDataResult } from '@/layout/hooks/api/use-linkedin-analysis-data'
import { AnalysisSection } from '@/pages/channel/linkedin/components/analysis/analysis-section'
import { buildAnalysis } from '@/pages/channel/linkedin/utils/__tests__/analysis-factory'

type StateOverrides = Partial<UseLinkedinAnalysisDataResult['state']>

function buildResult(overrides: StateOverrides = {}, refetch = vi.fn()): UseLinkedinAnalysisDataResult {
  return {
    state: { data: undefined, isLoading: false, isFetching: false, isFetched: true, isError: false, error: null, isNotSaved: false, ...overrides },
    actions: { refetch } as unknown as UseLinkedinAnalysisDataResult['actions'],
  }
}

function renderSection(overrides: StateOverrides = {}, approvedCount = 2, latestCollectedAt: string | null = null) {
  const refetch = vi.fn()
  render(
    <AnalysisSection analysis={buildResult(overrides, refetch)} approvedCount={approvedCount} latestCollectedAt={latestCollectedAt} />,
  )
  return { refetch }
}

describe('AnalysisSection', () => {
  it('shows the loading message', () => {
    renderSection({ isLoading: true })

    expect(screen.getByRole('status')).toHaveTextContent('Carregando a análise…')
    expect(screen.getByRole('heading', { name: 'Análise' })).toBeInTheDocument()
  })

  it('shows the error with a retry button that refetches', async () => {
    const user = userEvent.setup()
    const { refetch } = renderSection({ isError: true })

    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível carregar a análise.')
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(refetch).toHaveBeenCalledTimes(1)
  })

  it('shows the empty state when the analysis was not saved', () => {
    renderSection({ isNotSaved: true })

    expect(screen.getByText(/A análise ainda não foi feita/)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows the full analysis with summary, numbered conclusions and the other parts', () => {
    renderSection({ data: buildAnalysis() }, 2, '2026-12-08')

    expect(screen.getByText('Publicam carrossel e texto curto, com ritmo semanal.')).toBeInTheDocument()
    expect(screen.getByText(/feita no Claude Code a partir da coleta de 08\/12\/2026/)).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(2)
    for (const title of ['Resumo', 'O que foi lido', 'Entre concorrentes', 'Recomendação', 'Confiança e limites', 'O que falta coletar', 'Premissas']) {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0)
    }
    expect(screen.getByRole('table', { name: 'Formatos por concorrente' })).toBeInTheDocument()
    expect(document.querySelector('[data-estado="parcial"]')).toBeNull()
    expect(document.querySelector('[data-estado="desatualizada"]')).toBeNull()
  })

  it('warns that the analysis is partial with the missing competitor names', () => {
    renderSection({ data: buildAnalysis({ competitors: ['Alfa'], missingCompetitors: ['Beta'] }) })

    const notice = document.querySelector<HTMLElement>('[data-estado="parcial"]')
    expect(notice).not.toBeNull()
    expect(within(notice as HTMLElement).getByText(/cobre 1 de 2 concorrentes aprovados; faltam Beta/)).toBeInTheDocument()
  })

  it('warns that the analysis is outdated when a newer collection exists', () => {
    renderSection({ data: buildAnalysis() }, 2, '2026-12-15')

    const notice = document.querySelector<HTMLElement>('[data-estado="desatualizada"]')
    expect(notice).not.toBeNull()
    expect(notice).toHaveTextContent('Há coleta mais nova (15/12) que a análise (08/12)')
  })
})
