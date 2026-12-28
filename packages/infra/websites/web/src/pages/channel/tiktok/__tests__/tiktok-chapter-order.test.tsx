import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Channel } from '@/api/models/channel-analysis'
import { TiktokChapterId, type TiktokRoundData } from '@/api/models/tiktok-round-data'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { makeTiktokRoundDetails, renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { makeTiktokRoundData, makeTiktokWebEvidence } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { SummarySection } from '@/pages/channel/tiktok/components/chapters/summary/summary-section'
import { TiktokChannelPage } from '@/pages/channel/tiktok/tiktok-page'

const PROJECT_ID = 'p1'
const FIRST_ORDER = [
  'Resumo',
  'Mercado',
  'Clientes',
  'Concorrentes',
  'Canal',
  'Conteúdo',
  'Criadores',
  'Oportunidades',
]
const PAGES_ORDER = [
  'Resumo',
  'Concorrentes',
  'Criadores',
  'Conteúdo',
  'Canal',
  'Clientes',
  'Mercado',
  'Oportunidades',
]

const pagesRound = makeTiktokRoundDetails({ data: { scriptVersion: 2 }, round: { id: 'r2' } })
const firstRound = makeTiktokRoundDetails({ round: { id: 'r1' } })
const roundRoute = (roundId: string) => `GET ${API_ROUTES.tiktok.round(PROJECT_ID, roundId)}`

function renderPage(routes: MockRoutes = {}, search = '') {
  mockApi({
    [`GET ${API_ROUTES.channels.detail(PROJECT_ID, Channel.TIKTOK)}`]: {
      status: 404,
      body: { error: { code: 'ANALYSIS_NOT_FOUND', message: 'no research' } },
    },
    [`GET ${API_ROUTES.competitors.list(PROJECT_ID)}`]: { body: { competitors: [] } },
    [`GET ${API_ROUTES.tiktok.rounds(PROJECT_ID)}`]: { body: { rounds: [pagesRound, firstRound] } },
    [roundRoute('r2')]: { body: pagesRound },
    [roundRoute('r1')]: { body: firstRound },
    ...routes,
  })

  return renderWithProviders(<TiktokChannelPage />, {
    initialEntry: `/projects/${PROJECT_ID}/channels/tiktok/pesquisa-avancada${search}`,
    routePath: '/projects/:projectId/channels/tiktok/:tab?',
  })
}

function getMenuLabels() {
  const navigation = screen.getByRole('navigation', { name: 'Capítulos da pesquisa' })
  return within(navigation)
    .getAllByRole('button')
    .map((button) => button.textContent)
}

function getChapterNames() {
  return screen
    .getAllByRole('region')
    .map((region) => region.getAttribute('aria-label') ?? '')
    .filter((name) => FIRST_ORDER.includes(name))
}

function findChapter(name: string) {
  return screen.findByRole('region', { name })
}

function makeConclusionData(data: Partial<TiktokRoundData>): Partial<TiktokRoundData> {
  const { summary } = makeTiktokRoundData(data)
  const chapterIds = [TiktokChapterId.MARKET, TiktokChapterId.CUSTOMERS, TiktokChapterId.COMPETITORS]

  return {
    ...data,
    summary: {
      ...summary,
      conclusions: [
        {
          ...summary.conclusions[0]!,
          evidences: chapterIds.map((chapterId) => ({ ...makeTiktokWebEvidence(), chapterId })),
        },
      ],
    },
  }
}

describe('chapter order', () => {
  it('puts the chapters and the menu in the new order in a round with saved pages', async () => {
    renderPage()

    await findChapter('Mercado')

    expect(getChapterNames()).toEqual(PAGES_ORDER)
    expect(getMenuLabels()).toEqual(PAGES_ORDER)
  })

  it('keeps the chapters and the menu as they were in a round without version', async () => {
    renderPage({}, '?round=r1')

    await findChapter('Mercado')

    expect(getChapterNames()).toEqual(FIRST_ORDER)
    expect(getMenuLabels()).toEqual(FIRST_ORDER)
  })

  it('changes the menu together with the round', async () => {
    renderPage()
    await findChapter('Mercado')

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Rodada' }), 'r1')
    await findChapter('Mercado')

    expect(getMenuLabels()).toEqual(FIRST_ORDER)
    expect(getChapterNames()).toEqual(FIRST_ORDER)
  })

  it('keeps a single chapter marked when the round changes after a jump', async () => {
    Element.prototype.scrollIntoView = vi.fn()
    renderPage()
    await findChapter('Clientes')
    const getMenu = () => screen.getByRole('navigation', { name: 'Capítulos da pesquisa' })
    await userEvent.click(within(getMenu()).getByRole('button', { name: 'Clientes' }))

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Rodada' }), 'r1')
    await findChapter('Mercado')

    const marked = within(getMenu())
      .getAllByRole('button')
      .filter((button) => button.hasAttribute('aria-current'))
    expect(marked.map((button) => button.textContent)).toEqual(['Clientes'])
  })

  it('keeps the menu as it was while the round is loading', async () => {
    renderPage({ [roundRoute('r2')]: () => new Promise<never>(() => undefined) })

    expect(await screen.findByText('Carregando rodada…')).toBeInTheDocument()
    expect(getMenuLabels()).toEqual(FIRST_ORDER)
  })

  it.each([
    ['with saved pages', { scriptVersion: 2 as const }, ['Concorrentes', 'Clientes', 'Mercado']],
    ['without version', {}, ['Mercado', 'Clientes', 'Concorrentes']],
  ])('orders the chapter buttons of a conclusion in a round %s', (_, data, expected) => {
    renderTiktokRound(<SummarySection />, { data: makeConclusionData(data) })

    const conclusion = screen.getByRole('button', { name: /evidências/ }).parentElement as HTMLElement

    expect(
      within(conclusion)
        .getAllByRole('button')
        .map((button) => button.textContent)
        .slice(0, -1),
    ).toEqual(expected)
  })
})
