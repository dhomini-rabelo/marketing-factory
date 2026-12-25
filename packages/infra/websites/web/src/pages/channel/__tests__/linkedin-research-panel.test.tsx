import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Competitor } from '@/api/models/competitor'
import type { LinkedinCompetitorHttp } from '@/api/models/linkedin-competitor'
import { API_ROUTES } from '@/api/routes'
import { API_URL } from '@/core/config'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { ResearchStatusPanel } from '@/pages/channel/linkedin/components/research-status-panel'
import { buildCompetitorData } from '@/pages/channel/linkedin/utils/__tests__/linkedin-factory'
import { buildCompetitor } from '@/pages/channel/linkedin/utils/__tests__/research-factory'

const PROJECT_ID = 'p1'
const GROK_BUTTON = 'Copiar prompt do Grok'
const projectRoute = `GET ${API_ROUTES.projects.detail(PROJECT_ID)}`

const approved: Competitor[] = [buildCompetitor('Alfa Pesquisa'), buildCompetitor('Beta Insights')]

function buildFetched(name: string, status: 'complete' | 'partial'): LinkedinCompetitorHttp {
  return buildCompetitorData({ name, competitor: name, normalizedName: name.toLowerCase(), status })
}

function renderPanel(fetched: LinkedinCompetitorHttp[], hasError = false) {
  mockApi({ [projectRoute]: { body: { id: PROJECT_ID, name: 'Bancada' } } })
  return renderWithProviders(
    <ResearchStatusPanel projectId={PROJECT_ID} approved={approved} fetched={fetched} hasError={hasError} />,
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

    const step = (await screen.findByLabelText('Prompt para o Grok')).closest('[data-passo="coleta"]') as HTMLElement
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
