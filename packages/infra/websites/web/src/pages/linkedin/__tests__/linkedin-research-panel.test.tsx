import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Competitor } from '@/api/models/competitor'
import type { LinkedinCompetitorHttp } from '@/api/models/linkedin-competitor'
import { API_ROUTES } from '@/api/routes'
import { API_URL } from '@/core/config'
import type { UseLinkedinAnalysisDataResult } from '@/layout/hooks/api/use-linkedin-analysis-data'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { ResearchStatusPanel } from '@/pages/linkedin/components/research-status-panel'
import { buildAnalysis } from '@/pages/linkedin/utils/__tests__/analysis-factory'
import { buildCompetitorData } from '@/pages/linkedin/utils/__tests__/linkedin-factory'
import { buildCompetitor } from '@/pages/linkedin/utils/__tests__/research-factory'

const PROJECT_ID = 'p1'
const GROK_BUTTON = 'Copiar prompt do Grok'
const projectRoute = `GET ${API_ROUTES.projects.detail(PROJECT_ID)}`

const findCard = (title: string) => screen.getByRole('group', { name: title })
const collectCard = () => findCard('1 · Coletar')
const analysisCard = () => findCard('2 · Analisar')

const approved: Competitor[] = [buildCompetitor('Alfa Pesquisa'), buildCompetitor('Beta Insights')]

function buildFetched(name: string, status: 'complete' | 'partial'): LinkedinCompetitorHttp {
  return buildCompetitorData({ name, competitor: name, normalizedName: name.toLowerCase(), status })
}

type AnalysisState = Partial<UseLinkedinAnalysisDataResult['state']>

function buildAnalysisRequest(state: AnalysisState = {}): UseLinkedinAnalysisDataResult {
  return {
    state: {
      data: undefined,
      isLoading: false,
      isError: false,
      error: null,
      isNotSaved: true,
      ...state,
    },
    actions: { refetch: vi.fn() },
  } as unknown as UseLinkedinAnalysisDataResult
}

function renderPanel(fetched: LinkedinCompetitorHttp[], hasError = false, analysisState: AnalysisState = {}) {
  mockApi({ [projectRoute]: { body: { id: PROJECT_ID, name: 'Bancada' } } })
  return renderWithProviders(
    <ResearchStatusPanel
      projectId={PROJECT_ID}
      approved={approved}
      fetched={fetched}
      hasError={hasError}
      analysis={buildAnalysisRequest(analysisState)}
    />,
  )
}

afterEach(() => vi.restoreAllMocks())

describe('ResearchStatusPanel Grok prompt', () => {
  it.each([
    ['not done', []],
    ['partial', [buildFetched('Alfa Pesquisa', 'complete')]],
    ['complete', [buildFetched('Alfa Pesquisa', 'complete'), buildFetched('Beta Insights', 'complete')]],
  ])('offers the Grok prompt with a Copy button when the collection is %s', async (_state, fetched) => {
    renderPanel(fetched)

    const box = await screen.findByLabelText('Prompt para o Grok')
    expect(screen.getByRole('button', { name: GROK_BUTTON })).toBeEnabled()
    expect(box).toHaveTextContent(`PROJECT_ID: ${PROJECT_ID}.`)
    expect(box).toHaveTextContent(`${API_URL}/projects/${PROJECT_ID}`)
    expect(box.textContent).not.toContain('PROJECT_ID`')
    expect(box.textContent).not.toContain('troque pelo id')
  })

  it('keeps the status of step 1 next to the prompt', async () => {
    renderPanel([buildFetched('Alfa Pesquisa', 'partial')])

    await screen.findByLabelText('Prompt para o Grok')
    const step = collectCard()
    expect(within(step).getByText('Parcial')).toBeInTheDocument()
    expect(step.querySelector('[data-lista="faltam"]')).toHaveTextContent('Beta Insights')
  })

  it('copies the filled prompt and confirms with "Copiado"', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const { user } = renderPanel([])
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

    const box = await screen.findByLabelText('Prompt para o Grok')
    await user.click(screen.getByRole('button', { name: GROK_BUTTON }))

    expect(writeText).toHaveBeenCalledWith(box.textContent)
    expect(await screen.findByRole('button', { name: 'Copiado' })).toBeInTheDocument()
  })

  it('does not offer the Grok prompt when the status could not be read', async () => {
    renderPanel([], true)

    expect(await screen.findByText(/Não foi possível ler o status/)).toBeInTheDocument()
    expect(screen.queryByLabelText('Prompt para o Grok')).not.toBeInTheDocument()
  })
})

describe('ResearchStatusPanel compact cards', () => {
  it('shows both prompts collapsed and expands one with "Ver prompt"', async () => {
    const { user } = renderPanel([buildFetched('Alfa Pesquisa', 'complete')])

    const grokDetails = (await screen.findByLabelText('Prompt para o Grok')).closest('details') as HTMLDetailsElement
    const claudeDetails = screen.getByLabelText('Prompt para o Claude Code').closest('details') as HTMLDetailsElement
    expect(grokDetails.open).toBe(false)
    expect(claudeDetails.open).toBe(false)

    await user.click(within(grokDetails).getByText('Ver prompt'))

    expect(grokDetails.open).toBe(true)
    expect(claudeDetails.open).toBe(false)
  })

  it('copies the prompt without expanding it', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const { user } = renderPanel([buildFetched('Alfa Pesquisa', 'complete')])
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

    const box = await screen.findByLabelText('Prompt para o Claude Code')
    await user.click(screen.getByRole('button', { name: 'Copiar prompt' }))

    expect(writeText).toHaveBeenCalledWith(box.textContent)
    expect((box.closest('details') as HTMLDetailsElement).open).toBe(false)
  })

  it('opens the prompt when copying fails so the text can be selected', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    const { user } = renderPanel([])
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

    const box = await screen.findByLabelText('Prompt para o Grok')
    await user.click(screen.getByRole('button', { name: GROK_BUTTON }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect((box.closest('details') as HTMLDetailsElement).open).toBe(true)
  })

  it('keeps the copy button outside the collapsible prompt and lists names with the full text as title', async () => {
    renderPanel([buildFetched('Alfa Pesquisa', 'partial')])

    const copyButton = await screen.findByRole('button', { name: GROK_BUTTON })
    expect(copyButton.closest('details')).toBeNull()
    const missingList = document.querySelector('[data-lista="faltam"]')
    expect(missingList).toHaveAttribute('title', 'Faltam: Beta Insights')
    expect(missingList).toHaveClass('line-clamp-2')
  })
})

describe('ResearchStatusPanel analysis state', () => {
  const collected = [buildFetched('Alfa Pesquisa', 'complete'), buildFetched('Beta Insights', 'complete')]
  it('says the analysis was not done when none was saved, and never says the app does not know', async () => {
    renderPanel(collected)

    await screen.findByLabelText('Prompt para o Claude Code')
    expect(analysisCard()).toHaveAttribute('data-estado', 'not-done')
    expect(within(analysisCard()).getByText('Análise: não feita')).toBeInTheDocument()
    expect(analysisCard().textContent).not.toContain('não sabe')
  })

  it('says when the analysis was done and offers the prompt to redo it', async () => {
    renderPanel(collected, false, {
      isNotSaved: false,
      data: buildAnalysis({ analyzedAt: '2099-01-10', collectedAt: '2099-01-10' }),
    })

    await screen.findByLabelText('Prompt para o Claude Code')
    expect(analysisCard()).toHaveAttribute('data-estado', 'done')
    expect(within(analysisCard()).getByText('Análise feita em 10/01/2099')).toBeInTheDocument()
    expect(within(analysisCard()).getByRole('button', { name: 'Copiar prompt' })).toBeInTheDocument()
  })

  it('says the analysis is outdated when the collection is newer', async () => {
    renderPanel(collected, false, {
      isNotSaved: false,
      data: buildAnalysis({ analyzedAt: '2000-01-10', collectedAt: '2000-01-10' }),
    })

    await screen.findByLabelText('Prompt para o Claude Code')
    expect(analysisCard()).toHaveAttribute('data-estado', 'outdated')
    expect(analysisCard()).toHaveTextContent('mais nova que a análise de')
  })

  it('does not claim the analysis was not done when its read failed', async () => {
    renderPanel(collected, false, { isNotSaved: false, isError: true })

    await screen.findByLabelText('Prompt para o Claude Code')
    expect(analysisCard()).toHaveAttribute('data-estado', 'unavailable')
    expect(analysisCard()).toHaveTextContent('Não foi possível ler o estado da análise')
    expect(analysisCard().textContent).not.toMatch(/não feit[ao]/i)
  })

  it('puts the PUT route of the project analysis in the Claude Code prompt', async () => {
    renderPanel(collected)

    const box = await screen.findByLabelText('Prompt para o Claude Code')
    expect(box).toHaveTextContent(`PUT ${API_URL}/projects/${PROJECT_ID}/channels/linkedin/analysis`)
  })
})

describe('ResearchStatusPanel common step cards', () => {
  const collected = [buildFetched('Alfa Pesquisa', 'complete'), buildFetched('Beta Insights', 'complete')]
  const savedAnalysis = { isNotSaved: false, data: buildAnalysis({ analyzedAt: '2099-01-10', collectedAt: '2099-01-10' }) }

  it('titles the two steps and tells where to paste each prompt', async () => {
    renderPanel(collected)

    await screen.findByLabelText('Prompt para o Claude Code')
    expect(within(collectCard()).getByText('Cole no Grok.')).toBeVisible()
    expect(within(analysisCard()).getByText('Cole no Claude Code.')).toBeVisible()
    expect(collectCard()).toHaveAttribute('data-estado', 'done')
    expect(within(collectCard()).getByText('Feito')).toBeVisible()
  })

  it('blocks step 2 without a button when there is no collection and no analysis', async () => {
    renderPanel([])

    await screen.findByLabelText('Prompt para o Grok')
    expect(analysisCard()).toHaveAttribute('data-estado', 'blocked')
    expect(within(analysisCard()).getByText('Falta coletar ao menos um concorrente no passo 1.')).toBeVisible()
    expect(within(analysisCard()).queryByRole('button')).not.toBeInTheDocument()
    expect(within(analysisCard()).queryByText('Próximo passo')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Prompt para o Claude Code')).not.toBeInTheDocument()
    expect(within(collectCard()).getByText('Próximo passo')).toBeVisible()
  })

  it.each<[string, AnalysisState]>([
    ['the analysis is done', savedAnalysis],
    ['the analysis could not be read', { isNotSaved: false, isError: true }],
  ])('marks a partial collection as the next step when %s', async (_case, analysisState) => {
    renderPanel([buildFetched('Alfa Pesquisa', 'complete')], false, analysisState)

    await screen.findByLabelText('Prompt para o Claude Code')
    expect(collectCard()).toHaveAttribute('data-estado', 'partial')
    expect(within(collectCard()).getByText('Próximo passo')).toBeVisible()
    expect(within(collectCard()).getByRole('button', { name: 'Copiar prompt do Grok' })).toHaveClass('bg-brand')
    expect(screen.getAllByText('Próximo passo')).toHaveLength(1)
  })

  it.each<[string, AnalysisState]>([
    ['was not done', {}],
    ['is outdated', { isNotSaved: false, data: buildAnalysis({ analyzedAt: '2000-01-10', collectedAt: '2000-01-10' }) }],
  ])('keeps only step 2 as the next step when the collection is partial and the analysis %s', async (_case, analysisState) => {
    renderPanel([buildFetched('Alfa Pesquisa', 'complete')], false, analysisState)

    await screen.findByLabelText('Prompt para o Claude Code')
    expect(within(analysisCard()).getByText('Próximo passo')).toBeVisible()
    expect(screen.getAllByText('Próximo passo')).toHaveLength(1)
  })

  it('marks no step while the saved analysis of a partial collection is loading', async () => {
    renderPanel([buildFetched('Alfa Pesquisa', 'complete')], false, { isNotSaved: false, isLoading: true })

    await screen.findByLabelText('Prompt para o Claude Code')
    expect(screen.queryByText('Próximo passo')).not.toBeInTheDocument()
  })

  it('keeps a saved analysis as done, with its date and no prompt, when there is no collection', async () => {
    renderPanel([], false, savedAnalysis)

    await screen.findByLabelText('Prompt para o Grok')
    expect(analysisCard()).toHaveAttribute('data-estado', 'done')
    expect(
      within(analysisCard()).getByText('Análise feita em 10/01/2099. Para refazer, colete ao menos um concorrente no passo 1.'),
    ).toBeVisible()
    expect(within(analysisCard()).queryByRole('button')).not.toBeInTheDocument()
  })

  it('hides the missing names and the partial collection note until "Ver prompt" is opened', async () => {
    const { user } = renderPanel([buildFetched('Alfa Pesquisa', 'complete')])

    await screen.findByLabelText('Prompt para o Claude Code')
    const missing = within(collectCard()).getByText('Faltam:')
    const partialNote = analysisCard().querySelector('[data-aviso="analise-parcial"]')
    expect(missing).not.toBeVisible()
    expect(partialNote).not.toBeVisible()

    await user.click(within(collectCard()).getByText('Ver prompt'))
    await user.click(within(analysisCard()).getByText('Ver prompt'))

    expect(missing).toBeVisible()
    expect(partialNote).toBeVisible()
  })

  it.each([
    ['with collection', collected, true],
    ['without collection', [], false],
  ])('shows the unreadable analysis state as a visible warning %s', async (_case, fetched, hasPrompt) => {
    renderPanel(fetched, false, { isNotSaved: false, isError: true })

    await screen.findByLabelText('Prompt para o Grok')
    expect(analysisCard()).toHaveAttribute('data-estado', 'unavailable')
    expect(within(analysisCard()).getByText('Não foi possível ler o estado da análise')).toBeVisible()
    expect(within(analysisCard()).queryByRole('button', { name: 'Copiar prompt' }) !== null).toBe(hasPrompt)
  })
})
