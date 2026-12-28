import { screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CompetitorApproval, CompetitorRole } from '@/api/models/competitor'
import { SeoRoundStatus, SeoTool, type SeoRound, type SeoRoundSummary } from '@/api/models/seo'
import { API_ROUTES } from '@/api/routes'
import { API_URL } from '@/core/config'
import { buildSeoPrompt } from '@/layout/utils/prompts/build-seo-prompt'
import type { MockRoutes } from '@/__tests__/utils/mock-api'
import { renderSeoTab } from '@/pages/seo/__tests__/utils/render-seo-tab'

const PROJECT_ID = 'p1'
const PANEL_TITLE = 'Status da pesquisa e próximo passo'
const STEP_TITLE = '1 · Coletar e analisar'
const NEW_ROUND_NOTE = 'Abre uma rodada nova. Para completar a última, use o comando no aviso dela.'
const COMPLETE_COMMAND_LABEL = 'Copiar comando para completar'

const summary: SeoRoundSummary = {
  id: 'r1',
  number: 1,
  tool: SeoTool.CLAUDE_CODE,
  collectedAt: '2026-11-21',
  status: SeoRoundStatus.COMPLETE,
  isLatest: true,
}

function buildRound(overrides: Partial<SeoRound> = {}): SeoRound {
  return {
    id: 'r1',
    tool: SeoTool.CLAUDE_CODE,
    collectedAt: '2026-11-21',
    note: 'Sem login nas contas.',
    market: 'Brasil, português',
    status: SeoRoundStatus.COMPLETE,
    missing: [],
    warnings: [],
    searches: [],
    pagesRead: 53,
    competitors: [
      { name: 'Secundário', role: CompetitorRole.SECONDARY, collected: true, pagesRead: 10, profile: {}, comparisons: [], clusters: [] },
      { name: 'Principal', role: CompetitorRole.MAIN, collected: true, pagesRead: 43, profile: {}, comparisons: [], clusters: [] },
    ],
    documents: [
      { title: 'A', fileName: 'a.md', about: 'a', size: 10, body: 'Corpo A' },
      { title: 'B', fileName: 'b.md', about: 'b', size: 20, body: 'Corpo B' },
    ],
    ...overrides,
  }
}

const partialSummary: SeoRoundSummary = { ...summary, status: SeoRoundStatus.PARTIAL }
const olderPartialSummary: SeoRoundSummary = {
  ...partialSummary,
  tool: SeoTool.GROK_BOT,
  collectedAt: '2026-11-14',
  isLatest: false,
}
const newerSummary: SeoRoundSummary = { ...summary, id: 'r2', number: 2 }
const LATEST_LABEL = 'Rodada 2 de 2 · a última · 21/11/2026 · Claude Code · completa'
const OLDER_LABEL = 'Rodada 1 de 2 · 14/11/2026 · Grok Bot · parcial'

function renderPage(round: SeoRound, rounds: SeoRoundSummary[] = [summary], routes: MockRoutes = {}, search = '') {
  return renderSeoTab({
    tab: 'pesquisa-avancada',
    search,
    routes: {
      [`GET ${API_ROUTES.seo.rounds(PROJECT_ID)}`]: { body: { rounds } },
      [`GET ${API_ROUTES.seo.round(PROJECT_ID, 'latest')}`]: { body: round },
      ...routes,
    },
  })
}

function renderPartialPage(routes: MockRoutes = {}) {
  return renderPage(buildRound({ status: SeoRoundStatus.PARTIAL, missing: ['Faltante'] }), [partialSummary], routes)
}

function renderTwoRounds() {
  return renderPage(buildRound({ id: 'r2' }), [olderPartialSummary, newerSummary], {
    [`GET ${API_ROUTES.seo.round(PROJECT_ID, 'r1')}`]: { body: buildRound({ pagesRead: 12 }) },
  })
}

async function findRoundSelect() {
  return screen.findByRole('combobox', { name: 'Rodada' })
}

async function findPanel() {
  return screen.findByRole('region', { name: PANEL_TITLE })
}

async function findStep() {
  return within(await findPanel()).findByRole('group', { name: STEP_TITLE })
}

function expectDoneStep(step: HTMLElement) {
  expect(step).toHaveAttribute('data-estado', 'done')
  expect(within(step).queryByText('Próximo passo')).not.toBeInTheDocument()
  expect(within(step).queryByText(NEW_ROUND_NOTE)).not.toBeInTheDocument()
  expect(within(step).getByRole('button', { name: 'Copiar prompt' })).toHaveClass('bg-ink')
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('SeoRoundHeader', () => {
  it('shows the collection card done above the competitor tabs, with no copy button in the round bar', async () => {
    renderPage(buildRound())

    const step = await findStep()
    expectDoneStep(step)

    const tabs = await screen.findByRole('navigation', { name: 'Visão geral ou um concorrente' })
    expect(screen.getByRole('heading', { name: 'Rodada da pesquisa', level: 2 })).toBeInTheDocument()
    expect((await findPanel()).compareDocumentPosition(tabs)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    const bar = document.querySelector<HTMLElement>('[data-secao="barra"]')!
    expect(within(bar).queryByRole('button', { name: 'Copiar prompt' })).not.toBeInTheDocument()
    expect(screen.queryByText(/importar/i)).not.toBeInTheDocument()
  })

  it('shows the card partial for a partial last round, copying the prompt that opens a new round', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const { user } = renderPartialPage()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

    const step = await findStep()
    expect(step).toHaveAttribute('data-estado', 'partial')
    expect(within(step).queryByText('Próximo passo')).not.toBeInTheDocument()
    expect(within(step).getByText(NEW_ROUND_NOTE)).toBeInTheDocument()
    expect(within(step).getByRole('button', { name: 'Copiar prompt' })).toHaveClass('bg-ink')

    await user.click(within(step).getByRole('button', { name: 'Copiar prompt' }))

    expect(writeText).toHaveBeenCalledWith(buildSeoPrompt({ projectId: PROJECT_ID, apiUrl: API_URL }))
    expect(await screen.findByRole('button', { name: COMPLETE_COMMAND_LABEL })).toBeInTheDocument()
  })

  it('locks the card while the competitors are not approved, keeping the command to complete the partial round', async () => {
    renderPartialPage({
      [`GET ${API_ROUTES.competitors.list(PROJECT_ID)}`]: {
        body: { approval: CompetitorApproval.PENDING, competitors: [] },
      },
    })

    const panel = within(await findPanel())

    expect(panel.getByRole('link', { name: 'Ir para Concorrentes' })).toHaveAttribute(
      'href',
      `/projects/${PROJECT_ID}/competitors`,
    )
    expect(await screen.findByRole('button', { name: COMPLETE_COMMAND_LABEL })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Copiar prompt' })).not.toBeInTheDocument()
  })

  it('follows the last round in the card while an older round is open', async () => {
    const olderSummary: SeoRoundSummary = { ...summary, isLatest: false }
    const latestSummary: SeoRoundSummary = { ...partialSummary, id: 'r2', number: 2 }
    const api = renderPage(
      buildRound(),
      [olderSummary, latestSummary],
      { [`GET ${API_ROUTES.seo.round(PROJECT_ID, 'r1')}`]: { body: buildRound() } },
      '?round=r1',
    )

    expect(await screen.findByText('53 páginas lidas')).toBeInTheDocument()
    expect(await findStep()).toHaveAttribute('data-estado', 'partial')
    expect(api.requestsTo('GET', API_ROUTES.seo.round(PROJECT_ID, 'r1'))).toHaveLength(1)
  })

  it('keeps the card while the open round is loading', async () => {
    const api = renderPage(buildRound(), [summary], {
      [`GET ${API_ROUTES.seo.round(PROJECT_ID, 'latest')}`]: () => new Promise<never>(() => {}),
    })

    expectDoneStep(await findStep())
    await waitFor(() => expect(api.requestsTo('GET', API_ROUTES.seo.round(PROJECT_ID, 'latest'))).toHaveLength(1))
    expect(screen.getByText('Carregando a rodada de SEO...')).toBeInTheDocument()
  })

  it('keeps the card when the open round fails to load', async () => {
    renderPage(buildRound(), [summary], {
      [`GET ${API_ROUTES.seo.round(PROJECT_ID, 'latest')}`]: {
        status: 500,
        body: { error: { code: 'INTERNAL', message: 'Falhou' } },
      },
    })

    expect(await screen.findByText('Não foi possível carregar a rodada.')).toBeInTheDocument()
    expectDoneStep(await findStep())
  })

  it('shows the pages read, the documents received and the agent note of the round', async () => {
    renderPage(buildRound())

    expect(await screen.findByText('53 páginas lidas')).toBeInTheDocument()
    expect(screen.getByText('2 documentos')).toBeInTheDocument()
    expect(screen.getByText('2 concorrentes')).toBeInTheDocument()
    expect(screen.getByText('21/11/2026')).toBeInTheDocument()
    expect(screen.getByText('Sem login nas contas.')).toBeInTheDocument()
  })

  it('keeps a long agent note whole behind a see more button that expands and collapses it', async () => {
    const longNote = `Parte 1 de 6 do teste. ${'As buscas no Google não foram feitas. '.repeat(8)}`.trim()
    const { user } = renderPage(buildRound({ note: longNote }))

    const seeMore = await screen.findByRole('button', { name: 'ver mais' })
    expect(seeMore).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText(longNote)).toHaveClass('line-clamp-2')

    await user.click(seeMore)

    const seeLess = screen.getByRole('button', { name: 'ver menos' })
    expect(seeLess).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(longNote)).not.toHaveClass('line-clamp-2')

    await user.click(seeLess)

    expect(screen.getByRole('button', { name: 'ver mais' })).toBeInTheDocument()
  })

  it('shows a short agent note whole, without a see more button', async () => {
    renderPage(buildRound())

    expect(await screen.findByText('Sem login nas contas.')).not.toHaveClass('line-clamp-2')
    expect(screen.queryByRole('button', { name: 'ver mais' })).not.toBeInTheDocument()
  })

  it('lists the main competitors first and the overview tab before them', async () => {
    renderPage(buildRound())

    await screen.findByText('53 páginas lidas')
    const tabs = within(screen.getByRole('region', { name: 'Pesquisa avançada' })).getAllByRole('button', { pressed: undefined })
    const names = tabs.map((tab) => tab.textContent).filter((text) => ['Visão geral', 'Principal', 'Secundário'].includes(text ?? ''))

    expect(names).toEqual(['Visão geral', 'Principal', 'Secundário'])
  })

  it('shows the partial banner with the missing competitors and the command to complete', async () => {
    renderPage(buildRound({ status: SeoRoundStatus.PARTIAL, missing: ['Faltante'] }), [{ ...summary, status: SeoRoundStatus.PARTIAL }])

    expect(await screen.findByText(/Ainda faltam: Faltante/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copiar comando para completar' })).toBeInTheDocument()
  })

  it('shows the last round selected, with its position, date, tool and status', async () => {
    renderTwoRounds()

    expect(await findRoundSelect()).toHaveDisplayValue(LATEST_LABEL)
  })

  it('lists every round in the order received, each one ending with its status', async () => {
    renderTwoRounds()

    const options = within(await findRoundSelect()).getAllByRole('option')

    expect(options.map((option) => option.textContent)).toEqual([OLDER_LABEL, LATEST_LABEL])
  })

  it('requests the older round chosen in the selector and shows its data', async () => {
    const api = renderTwoRounds()
    expect(await screen.findByText('53 páginas lidas')).toBeInTheDocument()

    await api.user.selectOptions(await findRoundSelect(), 'r1')

    expect(await screen.findByText('12 páginas lidas')).toBeInTheDocument()
    expect(api.requestsTo('GET', API_ROUTES.seo.round(PROJECT_ID, 'r1'))).toHaveLength(1)
    expect(await findRoundSelect()).toHaveDisplayValue(OLDER_LABEL)
  })
})
