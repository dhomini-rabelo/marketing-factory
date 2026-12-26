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

const START_TITLE = 'Comece pela pesquisa de SEO'
const NOTICE_LINK = 'Ver o prompt da coleta no topo desta tela'
const PROMPT_EXCERPT = `/projects/${PROJECT_ID}/seo/rounds`

const roundsRoute = `GET ${API_ROUTES.seo.rounds(PROJECT_ID)}`
const competitorsRoute = `GET ${API_ROUTES.competitors.list(PROJECT_ID)}`

const pendingRoutes: MockRoutes = {
  [competitorsRoute]: { body: { approval: CompetitorApproval.PENDING, competitors: [] } },
}

function queryStart() {
  return screen.queryByRole('region', { name: START_TITLE })
}

async function findStart() {
  return within(await screen.findByRole('region', { name: START_TITLE }))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('SeoPage research start, without a round', () => {
  it.each(SEO_PAGE_TABS.map((tab) => [tab.label, tab.slug] as const))(
    'shows the prompt and the three steps above the tabs on %s',
    async (_label, slug) => {
      renderSeoTab({ tab: slug })

      const start = await findStart()
      const bar = screen.getByRole('navigation', { name: 'Abas de SEO' })

      expect(start.getByRole('button', { name: 'Copiar prompt' })).toBeInTheDocument()
      expect(start.getAllByRole('listitem').map((step) => step.lastChild?.textContent)).toEqual([
        'Copie o prompt.',
        'Cole no Claude Code e espere o agente terminar.',
        'Recarregue esta tela para ver a rodada.',
      ])
      expect(screen.getByRole('region', { name: START_TITLE }).compareDocumentPosition(bar)).toBe(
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

    await user.click((await findStart()).getByRole('button', { name: 'Copiar prompt' }))

    expect(writeText).toHaveBeenCalledTimes(1)
    expect(writeText.mock.calls[0][0]).toContain(PROMPT_EXCERPT)
  })

  it('opens and closes the prompt text on demand', async () => {
    const { user } = renderSeoTab()
    const start = await findStart()
    const toggle = start.getByRole('button', { name: /Ver o prompt/ })

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(start.getByText((text) => text.includes(PROMPT_EXCERPT))).toHaveAttribute('aria-hidden', 'true')

    await user.click(toggle)

    expect(start.getByRole('button', { name: /Ocultar o prompt/ })).toHaveAttribute('aria-expanded', 'true')
    expect(start.getByText((text) => text.includes(PROMPT_EXCERPT))).toHaveAttribute('aria-hidden', 'false')
  })

  it('shows the prompt text when the copy fails', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    const { user } = renderSeoTab()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const start = await findStart()

    await user.click(start.getByRole('button', { name: 'Copiar prompt' }))

    expect(start.getByRole('button', { name: /Ocultar o prompt/ })).toBeInTheDocument()
    expect(start.getByRole('alert')).toHaveTextContent('Selecione o texto e copie à mão.')
  })

  it('keeps the prompt locked, with no way to open its text, while the competitors are not approved', async () => {
    renderSeoTab({ routes: pendingRoutes })

    const start = await findStart()

    expect(start.getByRole('link', { name: 'Ir para Concorrentes' })).toHaveAttribute(
      'href',
      `/projects/${PROJECT_ID}/competitors`,
    )
    expect(start.getByRole('button', { name: 'Aprove a lista para liberar' })).toBeDisabled()
    expect(start.queryByRole('button', { name: 'Copiar prompt' })).not.toBeInTheDocument()
    expect(start.queryByRole('button', { name: /Ver o prompt/ })).not.toBeInTheDocument()
    expect(screen.queryByText((text) => text.includes(PROMPT_EXCERPT))).not.toBeInTheDocument()
    expect(start.getAllByRole('listitem')).toHaveLength(3)
  })

  it('points the empty Pesquisa avançada to the block on top, without repeating the prompt', async () => {
    renderSeoTab({ tab: 'pesquisa-avancada' })

    const link = await getRegion('Pesquisa avançada').findByRole('link', { name: NOTICE_LINK })
    const start = await screen.findByRole('region', { name: START_TITLE })

    expect(link).toHaveAttribute('href', `#${start.id}`)
    expect(getRegion('Pesquisa avançada').getByText('Nenhuma rodada de SEO gravada ainda.')).toBeInTheDocument()
    expect(getRegion('Pesquisa avançada').queryByRole('button', { name: 'Copiar prompt' })).not.toBeInTheDocument()
  })
})

describe('SeoPage research start, hidden', () => {
  it('is absent once a round is recorded', async () => {
    renderSeoTab({ routes: buildRoundRoutes([]) })

    expect(await screen.findByText('pesquisa de 01/12/2026')).toBeInTheDocument()
    expect(queryStart()).not.toBeInTheDocument()
    expect(screen.queryByText('ainda sem rodada')).not.toBeInTheDocument()
  })

  it('is absent while the rounds are loading', async () => {
    const api = renderSeoTab({ routes: { [roundsRoute]: () => new Promise<never>(() => {}) } })

    await waitFor(() => expect(api.requestsTo('GET', API_ROUTES.competitors.list(PROJECT_ID))).toHaveLength(1))
    await waitFor(() => expect(api.queryClient.isFetching()).toBe(1))

    expect(queryStart()).not.toBeInTheDocument()
    expect(screen.queryByText('ainda sem rodada')).not.toBeInTheDocument()
  })

  it('is absent when the rounds request fails', async () => {
    const api = renderSeoTab({
      routes: { [roundsRoute]: { status: 500, body: { error: { code: 'INTERNAL', message: 'Falhou' } } } },
    })

    await waitFor(() => expect(api.requestsTo('GET', API_ROUTES.seo.rounds(PROJECT_ID))).toHaveLength(1))
    await waitFor(() => expect(api.queryClient.isFetching()).toBe(0))

    expect(queryStart()).not.toBeInTheDocument()
    expect(screen.queryByText('ainda sem rodada')).not.toBeInTheDocument()
  })

  it('does not flash the locked prompt while the competitors are still loading', async () => {
    const api = renderSeoTab({ routes: { [competitorsRoute]: () => new Promise<never>(() => {}) } })

    expect(await screen.findByText('ainda sem rodada')).toBeInTheDocument()
    await waitFor(() => expect(api.queryClient.isFetching()).toBe(1))

    expect(queryStart()).not.toBeInTheDocument()
  })
})
