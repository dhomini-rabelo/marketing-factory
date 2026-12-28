import { act, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CompetitorApproval, CompetitorRole, type Competitor, type CompetitorsList } from '@/api/models/competitor'
import type { MarketResearch } from '@/api/models/market-research'
import { ProjectPhase, ProjectPlatform, type Project } from '@/api/models/project'
import { API_ROUTES } from '@/api/routes'
import { holdSecondReply, holdThirdReply, letQueriesRender, regainWindowFocus } from '@/__tests__/utils/hold-second-reply'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { COMPETITORS_CHAPTER, MARKET_RESEARCH, SUMMARY_CHAPTER } from '@/pages/project-home/__tests__/utils/market-research-fixture'
import { ProjectHomePage } from '@/pages/project-home/page'

const PROJECT_ID = 'p1'
const PROJECT_PATH = `/projects/${PROJECT_ID}`
const RESEARCH_PATH = `${PROJECT_PATH}/pesquisa-avancada`
const RESEARCH_API_PATH = API_ROUTES.marketResearch.detail(PROJECT_ID)
const RESEARCH_ROUTE = `GET ${RESEARCH_API_PATH}`

const project: Project = {
  id: PROJECT_ID,
  name: 'Agenda Clínica',
  platform: ProjectPlatform.WEB,
  phase: ProjectPhase.NO_CUSTOMERS,
  description: 'Agendamento para clínicas em Portugal',
  createdAt: '2026-03-01T12:00:00.000Z',
  updatedAt: '2026-03-01T12:00:00.000Z',
}

const competitors: CompetitorsList = { approval: CompetitorApproval.PENDING, competitors: [] }

const marketOnly: MarketResearch = {
  ...MARKET_RESEARCH,
  chapters: { ...MARKET_RESEARCH.chapters, customers: null },
}

const withCompetitors: MarketResearch = {
  ...MARKET_RESEARCH,
  chapters: {
    ...MARKET_RESEARCH.chapters,
    competitors: { researchedAt: '2026-12-24', savedAt: '2026-12-24T12:00:00.000Z', data: COMPETITORS_CHAPTER },
  },
}

function withSummary(savedAt: string): MarketResearch {
  return {
    ...withCompetitors,
    chapters: {
      ...withCompetitors.chapters,
      summary: { researchedAt: '2026-12-24', savedAt, data: SUMMARY_CHAPTER },
    },
  }
}

function buildCompetitor(name: string): Competitor {
  return {
    id: name.toLowerCase(),
    name,
    role: CompetitorRole.MAIN,
    marketFocus: 'clínicas',
    services: 'agenda',
    features: 'lembretes',
    audience: 'recepção',
    rationale: 'disputa o mesmo cliente',
    url: null,
    incorrect: false,
    qualifiedAt: '2026-12-01T12:00:00.000Z',
  }
}

function renderPage(researchHandler: MockRoutes[string], initialEntry = RESEARCH_PATH, list = competitors) {
  const api = mockApi({
    [`GET ${API_ROUTES.projects.detail(PROJECT_ID)}`]: { body: project },
    [`GET ${API_ROUTES.documents.list(PROJECT_ID)}`]: { body: { documents: [] } },
    [`GET ${API_ROUTES.competitors.list(PROJECT_ID)}`]: { body: list },
    [RESEARCH_ROUTE]: researchHandler,
  })
  const view = renderWithProviders(<ProjectHomePage />, { initialEntry, routePath: '/projects/:projectId/*' })
  return { ...view, ...api }
}

function getTabs() {
  return within(screen.getByRole('navigation', { name: 'Abas do projeto' }))
}

async function findChapterButtons() {
  const nav = await screen.findByRole('navigation', { name: 'Capítulos da pesquisa' })
  return within(nav)
    .getAllByRole('button')
    .map((button) => button.textContent)
}

describe('ProjectHomePage: "Pesquisa avançada" tab', () => {
  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })

  it('says it is loading while the research has not arrived', () => {
    renderPage(() => new Promise(() => {}))

    expect(screen.getByRole('status')).toHaveTextContent('Carregando a pesquisa de mercado...')
    expect(getTabs().getByRole('link', { name: 'Pesquisa avançada' })).toHaveAttribute('aria-current', 'page')
  })

  it('shows the error and loads the research after "Tentar de novo"', async () => {
    let attempts = 0
    const { user, requestsTo } = renderPage(() => {
      attempts += 1
      if (attempts === 1) return { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'falhou' } } }
      return { body: MARKET_RESEARCH }
    })

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar a pesquisa de mercado.')
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByRole('region', { name: 'Mercado' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(requestsTo('GET', RESEARCH_API_PATH)).toHaveLength(2)
  })

  it('says there is no research yet, without treating it as an error', async () => {
    renderPage({ status: 404, body: { error: { code: 'MARKET_RESEARCH_NOT_FOUND', message: 'sem pesquisa' } } })

    expect(await screen.findByText('Nenhuma pesquisa avançada de Mercado gravada ainda.')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Capítulos da pesquisa' })).not.toBeInTheDocument()
  })

  it('keeps the empty notice and the open prompt when the window regains focus', async () => {
    const secondReply = holdSecondReply({
      status: 404,
      body: { error: { code: 'MARKET_RESEARCH_NOT_FOUND', message: 'sem pesquisa' } },
    })
    const approved = { approval: CompetitorApproval.APPROVED, competitors: [buildCompetitor('Calendly')] }
    const { user, queryClient, requestsTo } = renderPage(secondReply.handler, RESEARCH_PATH, approved)
    const notice = await screen.findByText('Nenhuma pesquisa avançada de Mercado gravada ainda.')
    const [toggle] = await screen.findAllByText('Ver prompt')
    await user.click(toggle)
    const prompt = toggle.closest('details')
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))

    await regainWindowFocus()

    expect(requestsTo('GET', RESEARCH_API_PATH)).toHaveLength(2)
    expect(screen.getByText('Nenhuma pesquisa avançada de Mercado gravada ainda.')).toBe(notice)
    expect(prompt).toBeInTheDocument()
    expect(prompt).toHaveAttribute('open')

    secondReply.release()
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
    expect(screen.getByText('Nenhuma pesquisa avançada de Mercado gravada ainda.')).toBe(notice)
    expect(prompt).toHaveAttribute('open')
  })

  it('turns into error when asking again for a research not saved yet fails', async () => {
    let calls = 0
    renderPage(() =>
      calls++ === 0
        ? { status: 404, body: { error: { code: 'MARKET_RESEARCH_NOT_FOUND', message: 'sem pesquisa' } } }
        : { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'falhou' } } },
    )
    await screen.findByText('Nenhuma pesquisa avançada de Mercado gravada ainda.')

    await regainWindowFocus()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar a pesquisa de mercado.')
    expect(screen.queryByText('Nenhuma pesquisa avançada de Mercado gravada ainda.')).not.toBeInTheDocument()
  })

  it('shows that it is trying again after a research not saved yet failed to be asked again', async () => {
    const thirdReply = holdThirdReply(
      { status: 404, body: { error: { code: 'MARKET_RESEARCH_NOT_FOUND', message: 'sem pesquisa' } } },
      { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'falhou' } } },
    )
    const { user } = renderPage(thirdReply.handler)
    await screen.findByText('Nenhuma pesquisa avançada de Mercado gravada ainda.')
    await regainWindowFocus()
    const retry = await screen.findByRole('button', { name: 'Tentar de novo' })

    await user.click(retry)
    await act(letQueriesRender)

    expect(retry).toBeInTheDocument()
    expect(retry).toHaveTextContent('Tentando de novo…')

    thirdReply.release()

    await waitFor(() => expect(retry).toHaveTextContent('Tentar de novo'))
  })

  it('shows the error, not the empty notice, when the project does not exist', async () => {
    renderPage({ status: 404, body: { error: { code: 'PROJECT_NOT_FOUND', message: 'sem projeto' } } })

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar a pesquisa de mercado.')
    expect(screen.queryByText('Nenhuma pesquisa avançada de Mercado gravada ainda.')).not.toBeInTheDocument()
  })

  it('shows the saved chapter and names the missing ones when the research is partial', async () => {
    renderPage({ body: marketOnly })

    expect(await findChapterButtons()).toEqual(['Mercado'])
    expect(screen.getByRole('note')).toHaveTextContent('Capítulos que faltam: Resumo, Clientes, Concorrentes.')
    expect(screen.getByRole('region', { name: 'Mercado' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Clientes' })).not.toBeInTheDocument()
  })

  it('shows both chapters with the home market of the project and the latest research date', async () => {
    renderPage({ body: MARKET_RESEARCH })

    expect(await findChapterButtons()).toEqual(['Mercado', 'Clientes'])
    const nav = screen.getByRole('navigation', { name: 'Capítulos da pesquisa' })
    expect(nav.parentElement).toHaveTextContent('Pesquisada em 24/12/2026')
    expect(nav.parentElement).toHaveTextContent('· Portugal')
    const market = within(screen.getByRole('region', { name: 'Mercado' }))
    expect(market.getByRole('group', { name: 'Portugal' })).toHaveTextContent('Clínicas marcam consultas online em Portugal')
    const customers = within(screen.getByRole('region', { name: 'Clientes' }))
    expect(customers.getAllByRole('group', { name: 'Portugal' })[0]).toHaveTextContent(
      'Recepção com o telefone ocupado em Portugal',
    )
    expect(screen.queryByText('Brasil')).not.toBeInTheDocument()
  })

  it('puts Resumo first among the four chapters and reports nothing outdated', async () => {
    renderPage({ body: withSummary('2026-12-25T12:00:00.000Z') })

    expect(await findChapterButtons()).toEqual(['Resumo', 'Mercado', 'Clientes', 'Concorrentes'])
    const regions = screen.getAllByRole('region', { name: /^(Resumo|Mercado|Clientes|Concorrentes)$/ })
    expect(regions.map((region) => region.getAttribute('aria-label'))).toEqual(['Resumo', 'Mercado', 'Clientes', 'Concorrentes'])
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
  })

  it('works without Resumo and names it as missing', async () => {
    renderPage({ body: withCompetitors })

    expect(await findChapterButtons()).toEqual(['Mercado', 'Clientes', 'Concorrentes'])
    expect(screen.queryByRole('region', { name: 'Resumo' })).not.toBeInTheDocument()
    expect(screen.getByRole('note')).toHaveTextContent('Capítulos que faltam: Resumo.')
    expect(screen.getByRole('note')).not.toHaveTextContent('desatualizado')
  })

  it('says Resumo is outdated when a chapter was saved after it', async () => {
    renderPage({ body: withSummary('2026-12-22T12:00:00.000Z') })

    expect(await screen.findByRole('note')).toHaveTextContent(
      'Resumo desatualizado. Capítulos gravados depois dele: Clientes, Concorrentes.',
    )
    expect(screen.getByRole('region', { name: 'Resumo' })).toBeInTheDocument()
  })

  it('takes the reader from a conclusion to the chapter of its evidence', async () => {
    const scrolled = vi.fn()
    Element.prototype.scrollIntoView = function scrollIntoView(this: Element) {
      scrolled(this.getAttribute('aria-label'))
    }
    const { user } = renderPage({ body: withSummary('2026-12-25T12:00:00.000Z') })
    const conclusions = await screen.findByRole('list', { name: 'Conclusões' })

    await user.click(within(conclusions).getByRole('button', { name: 'Mercado' }))

    expect(scrolled).toHaveBeenLastCalledWith('Mercado')
  })

  it('names the approved competitors that the Concorrentes chapter leaves out', async () => {
    const approved = {
      approval: CompetitorApproval.APPROVED,
      competitors: [buildCompetitor('agendajá'), buildCompetitor('Calendly')],
    }
    renderPage({ body: withCompetitors }, RESEARCH_PATH, approved)

    expect(await findChapterButtons()).toEqual(['Mercado', 'Clientes', 'Concorrentes'])
    expect(await screen.findByText('Concorrentes aprovados que faltam em Concorrentes: Calendly.')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Concorrentes' })).toHaveTextContent('AgendaJá promete agenda cheia')
  })

  it('opens from the project data tab and goes back to it', async () => {
    const { user } = renderPage({ body: MARKET_RESEARCH }, PROJECT_PATH)
    await screen.findByRole('heading', { name: 'Agenda Clínica', level: 1 })

    await user.click(getTabs().getByRole('link', { name: 'Pesquisa avançada' }))

    expect(await screen.findByRole('region', { name: 'Mercado' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Agenda Clínica', level: 1 })).not.toBeInTheDocument()

    await user.click(getTabs().getByRole('link', { name: 'Dados do projeto' }))

    expect(await screen.findByRole('heading', { name: 'Agenda Clínica', level: 1 })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Mercado' })).not.toBeInTheDocument()
  })
})
