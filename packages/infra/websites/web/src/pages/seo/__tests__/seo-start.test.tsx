import { screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CompetitorApproval } from '@/api/models/competitor'
import { API_ROUTES } from '@/api/routes'
import { API_URL } from '@/core/config'
import { buildSeoPrompt } from '@/layout/utils/prompts/build-seo-prompt'
import type { MockRoutes } from '@/__tests__/utils/mock-api'
import { getRegion, renderSeoTab } from '@/pages/seo/__tests__/utils/render-seo-tab'
import { buildRoundRoutes, PROJECT_ID } from '@/pages/seo/__tests__/utils/seo-round-fixtures'
import { SEO_PAGE_TABS } from '@/pages/seo/utils/seo-page-tabs'

const PANEL_TITLE = 'Status da pesquisa e próximo passo'
const STEP_TITLE = '1 · Coletar e analisar'
const NOTICE_LINK = 'Ver o prompt da coleta no topo desta tela'
const PROMPT_EXCERPT = `/projects/${PROJECT_ID}/seo/rounds`

const roundsRoute = `GET ${API_ROUTES.seo.rounds(PROJECT_ID)}`
const competitorsRoute = `GET ${API_ROUTES.competitors.list(PROJECT_ID)}`

const pendingRoutes: MockRoutes = {
  [competitorsRoute]: { body: { approval: CompetitorApproval.PENDING, competitors: [] } },
}

function queryPanel() {
  return screen.queryByRole('region', { name: PANEL_TITLE })
}

async function findPanel() {
  return within(await screen.findByRole('region', { name: PANEL_TITLE }))
}

async function findStep() {
  return (await findPanel()).findByRole('group', { name: STEP_TITLE })
}

function getPromptDetails(step: HTMLElement) {
  return within(step).getByText('Ver prompt').closest('details')
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('SeoPage research start, without a round', () => {
  it.each(SEO_PAGE_TABS.map((tab) => [tab.label, tab.slug] as const))(
    'shows the collection step card above the tabs on %s',
    async (_label, slug) => {
      renderSeoTab({ tab: slug })

      const step = await findStep()
      const bar = screen.getByRole('navigation', { name: 'Abas de SEO' })

      expect(step).toHaveAttribute('data-estado', 'not-done')
      expect(within(step).getByText('Próximo passo')).toBeInTheDocument()
      expect(within(step).getByText('Cole no Claude Code.')).toBeInTheDocument()
      expect(within(step).getByRole('button', { name: 'Copiar prompt' })).toHaveClass('bg-brand')
      expect(screen.getByRole('region', { name: PANEL_TITLE }).compareDocumentPosition(bar)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
      const collectionPrompt = buildSeoPrompt({ projectId: PROJECT_ID, apiUrl: API_URL })
      expect(screen.getAllByText((_text, element) => element?.textContent === collectionPrompt)).toHaveLength(1)
    },
  )

  it('copies the collection prompt of the project', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const { user } = renderSeoTab()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

    await user.click((await findPanel()).getByRole('button', { name: 'Copiar prompt' }))

    expect(writeText).toHaveBeenCalledTimes(1)
    expect(writeText.mock.calls[0][0]).toContain(PROMPT_EXCERPT)
  })

  it('opens the prompt text on demand, with what to do after the agent finishes', async () => {
    const { user } = renderSeoTab()
    const step = await findStep()

    expect(getPromptDetails(step)).not.toHaveAttribute('open')

    await user.click(within(step).getByText('Ver prompt'))

    expect(getPromptDetails(step)).toHaveAttribute('open')
    expect(within(step).getByLabelText('Prompt da coleta de SEO')).toHaveTextContent(PROMPT_EXCERPT)
    expect(
      within(step).getByText('Quando o agente terminar, recarregue esta tela para ver a rodada.'),
    ).toBeInTheDocument()
  })

  it('shows the prompt text when the copy fails', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    const { user } = renderSeoTab()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const step = await findStep()

    await user.click(within(step).getByRole('button', { name: 'Copiar prompt' }))

    expect(getPromptDetails(step)).toHaveAttribute('open')
    expect(within(step).getByRole('alert')).toHaveTextContent('Selecione o texto e copie à mão.')
  })

  it('keeps the prompt locked, with no way to open its text, while the competitors are not approved', async () => {
    renderSeoTab({ routes: pendingRoutes })

    const panel = await findPanel()

    expect(panel.getByRole('link', { name: 'Ir para Concorrentes' })).toHaveAttribute(
      'href',
      `/projects/${PROJECT_ID}/competitors`,
    )
    expect(panel.getByText('Aprove a lista de concorrentes para liberar a pesquisa.')).toBeInTheDocument()
    expect(panel.queryByRole('group')).not.toBeInTheDocument()
    expect(panel.queryByRole('button', { name: 'Copiar prompt' })).not.toBeInTheDocument()
    expect(panel.queryByText('Ver prompt')).not.toBeInTheDocument()
    expect(screen.queryByText((text) => text.includes(PROMPT_EXCERPT))).not.toBeInTheDocument()
  })

  it('offers to check the competitor list again when it fails, without asking to approve it', async () => {
    const api = renderSeoTab({
      routes: { [competitorsRoute]: { status: 500, body: { error: { code: 'INTERNAL', message: 'Falhou' } } } },
    })

    const panel = await findPanel()

    expect(panel.queryByText(/Aprove a lista/)).not.toBeInTheDocument()
    expect(panel.queryByRole('button', { name: 'Copiar prompt' })).not.toBeInTheDocument()
    expect(api.requestsTo('GET', API_ROUTES.competitors.list(PROJECT_ID))).toHaveLength(1)

    await api.user.click(panel.getByRole('button', { name: 'Conferir de novo' }))

    await waitFor(() => expect(api.requestsTo('GET', API_ROUTES.competitors.list(PROJECT_ID))).toHaveLength(2))
  })

  it('points the empty Pesquisa avançada to the block on top, without repeating the prompt', async () => {
    renderSeoTab({ tab: 'pesquisa-avancada' })

    const link = await getRegion('Pesquisa avançada').findByRole('link', { name: NOTICE_LINK })
    const panel = await screen.findByRole('region', { name: PANEL_TITLE })

    expect(link).toHaveAttribute('href', '#inicio-pesquisa-seo')
    expect(document.getElementById('inicio-pesquisa-seo')).toContainElement(panel)
    expect(
      getRegion('Pesquisa avançada').getByText('Nenhuma pesquisa avançada de SEO gravada ainda.'),
    ).toBeInTheDocument()
    expect(getRegion('Pesquisa avançada').queryByRole('button', { name: 'Copiar prompt' })).not.toBeInTheDocument()
  })
})

describe('SeoPage research start, hidden', () => {
  it('is absent once a round is recorded', async () => {
    renderSeoTab({ routes: buildRoundRoutes([]) })

    expect(await screen.findByText('pesquisa de 01/12/2026')).toBeInTheDocument()
    expect(queryPanel()).not.toBeInTheDocument()
    expect(screen.queryByText('ainda sem rodada')).not.toBeInTheDocument()
  })

  it('is absent while the rounds are loading', async () => {
    const api = renderSeoTab({ routes: { [roundsRoute]: () => new Promise<never>(() => {}) } })

    await waitFor(() => expect(api.requestsTo('GET', API_ROUTES.seo.rounds(PROJECT_ID))).toHaveLength(1))
    await waitFor(() => expect(api.queryClient.isFetching()).toBe(1))

    expect(api.requestsTo('GET', API_ROUTES.competitors.list(PROJECT_ID))).toHaveLength(0)
    expect(queryPanel()).not.toBeInTheDocument()
    expect(screen.queryByText('ainda sem rodada')).not.toBeInTheDocument()
  })

  it('is absent when the rounds request fails', async () => {
    const api = renderSeoTab({
      routes: { [roundsRoute]: { status: 500, body: { error: { code: 'INTERNAL', message: 'Falhou' } } } },
    })

    await waitFor(() => expect(api.requestsTo('GET', API_ROUTES.seo.rounds(PROJECT_ID))).toHaveLength(1))
    await waitFor(() => expect(api.queryClient.isFetching()).toBe(0))

    expect(queryPanel()).not.toBeInTheDocument()
    expect(screen.queryByText('ainda sem rodada')).not.toBeInTheDocument()
  })

  it('is absent from the advanced research tab when the rounds request fails', async () => {
    const api = renderSeoTab({
      tab: 'pesquisa-avancada',
      routes: { [roundsRoute]: { status: 500, body: { error: { code: 'INTERNAL', message: 'Falhou' } } } },
    })

    await waitFor(() => expect(api.requestsTo('GET', API_ROUTES.seo.rounds(PROJECT_ID))).toHaveLength(1))
    await waitFor(() => expect(api.queryClient.isFetching()).toBe(0))

    expect(queryPanel()).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Rodada da pesquisa' })).not.toBeInTheDocument()
  })

  it('does not flash the locked prompt while the competitors are still loading', async () => {
    const api = renderSeoTab({ routes: { [competitorsRoute]: () => new Promise<never>(() => {}) } })

    expect(await screen.findByText('ainda sem rodada')).toBeInTheDocument()
    await waitFor(() => expect(api.queryClient.isFetching()).toBe(1))

    expect(queryPanel()).not.toBeInTheDocument()
  })
})
