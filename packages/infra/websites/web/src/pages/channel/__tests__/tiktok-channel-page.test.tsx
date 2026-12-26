import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Channel, FindingAspect, FindingKind, type ChannelAnalysis } from '@/api/models/channel-analysis'
import { CompetitorApproval, CompetitorRole, type CompetitorsList } from '@/api/models/competitor'
import { TiktokRoundStatus, type TiktokRoundSummary } from '@/api/models/tiktok'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { API_URL } from '@/core/config'
import { ChannelPage } from '@/pages/channel/page'
import { buildAnalysisPrompt } from '@/pages/channel/tiktok/utils/build-analysis-prompt'
import { buildBlockScript, buildBlockSheets, buildResearchScript } from '@/pages/channel/tiktok/utils/build-research-script'
import { SCRIPT_BLOCKS } from '@/pages/channel/tiktok/utils/script-blocks'

const PROJECT_ID = 'p1'
const START_TITLE = 'Comece pela pesquisa do TikTok'
const NO_ROUND_NOTE = 'ainda não há rodada'
const NOT_READY = 'a leitura da rodada nesta tela ainda não está pronta'
const NOT_COLLECTED = 'Este canal ainda não foi coletado.'
const COPY_SCRIPT = 'Copiar o roteiro inteiro (33 consultas)'
const [FIRST_BLOCK] = SCRIPT_BLOCKS

const channelRoute = `GET ${API_ROUTES.channels.detail(PROJECT_ID, Channel.TIKTOK)}`
const competitorsRoute = `GET ${API_ROUTES.competitors.list(PROJECT_ID)}`
const roundsRoute = `GET ${API_ROUTES.tiktok.rounds(PROJECT_ID)}`

const serverError = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } }
const notCollected = { status: 404, body: { error: { code: 'ANALYSIS_NOT_FOUND', message: 'Sem pesquisa' } } }
const neverReplies = () => new Promise<never>(() => undefined)

const competitorsList: CompetitorsList = {
  approval: CompetitorApproval.APPROVED,
  competitors: [
    {
      id: 'tldv',
      name: 'tl;dv',
      role: CompetitorRole.MAIN,
      marketFocus: 'Foco',
      services: 'Serviços',
      features: 'Funções',
      audience: 'Público',
      rationale: 'Motivo',
      url: null,
      incorrect: false,
      qualifiedAt: '2026-03-01T12:00:00.000Z',
    },
  ],
}

const analysis: ChannelAnalysis = {
  channel: Channel.TIKTOK,
  partial: false,
  score: 7,
  rationale: 'Dois concorrentes publicam vídeo toda semana.',
  bestContent: { type: 'Demonstração curta', evidence: 'Vídeos mais vistos dos perfis.', basis: FindingKind.FACT },
  findings: [
    {
      competitor: 'tl;dv',
      aspect: FindingAspect.FORMAT,
      kind: FindingKind.FACT,
      statement: 'Abre os vídeos com a tela do produto.',
      url: 'https://tldv.example/video',
      excerpt: 'Veja a tela',
      tool: 'WebFetch',
    },
  ],
  collectedAt: '2026-03-15T12:00:00.000Z',
}

const round: TiktokRoundSummary = {
  id: 'r2',
  collectedAt: '2026-03-10T12:00:00.000Z',
  createdAt: '2026-03-10T12:00:00.000Z',
  savedAt: '2026-03-10T12:00:00.000Z',
  status: TiktokRoundStatus.PARTIAL,
  done: 12,
  total: 33,
}

function renderPage(routes: MockRoutes = {}) {
  const api = mockApi({
    [channelRoute]: { body: analysis },
    [competitorsRoute]: { body: competitorsList },
    [roundsRoute]: { body: { rounds: [] } },
    ...routes,
  })
  const view = renderWithProviders(<ChannelPage />, {
    initialEntry: `/projects/${PROJECT_ID}/channels/tiktok`,
    routePath: '/projects/:projectId/channels/:channel',
  })
  const writeText = vi.spyOn(navigator.clipboard, 'writeText')
  return { ...view, ...api, writeText }
}

function findScript() {
  return screen.findByRole('button', { name: COPY_SCRIPT })
}

function getStatusBar() {
  return screen.getByRole('navigation', { name: 'Partes da pesquisa' }).parentElement as HTMLElement
}

function getQueryNumbers() {
  return screen
    .getAllByRole('button', { name: /^Modelo da consulta/ })
    .map((button) => Number(button.getAttribute('aria-label')?.match(/consulta (\d+)/)?.[1]))
}

function getPromptText() {
  return within(screen.getByRole('region', { name: START_TITLE }))
}

describe('TiktokChannelPage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it.each([
    ['the channel', channelRoute],
    ['the competitors', competitorsRoute],
    ['the rounds', roundsRoute],
  ])('waits while %s is loading', async (_, route) => {
    renderPage({ [route]: neverReplies })

    await new Promise((resolve) => setTimeout(resolve, 20))

    expect(screen.getByRole('status')).toHaveTextContent('Carregando canal...')
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
  })

  it('shows the header, the parts in order and the initial research in the last one', async () => {
    renderPage()

    const research = await screen.findByRole('region', { name: 'Pesquisa inicial' })

    expect(screen.getByRole('heading', { level: 1, name: 'TikTok' })).toBeInTheDocument()
    expect(screen.getAllByText(/^Coletado /)).toHaveLength(1)
    expect(within(research).getByLabelText('Nota 7 de 10')).toBeInTheDocument()
    expect(within(research).getByText(analysis.rationale)).toBeInTheDocument()
    expect(within(research).getByText('Abre os vídeos com a tela do produto.')).toBeInTheDocument()
    const navigation = screen.getByRole('navigation', { name: 'Partes da pesquisa' })
    expect(within(navigation).getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Começo',
      'Roteiro',
      'TikTok One',
      'Biblioteca',
      'Creative Center',
      'Creator Search Insights',
      'Pesquisa inicial',
    ])
  })

  it('keeps the script open to a project without initial research', async () => {
    renderPage({ [channelRoute]: notCollected })

    await findScript()

    expect(screen.getByRole('heading', { level: 1, name: 'TikTok' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('navigation', { name: 'Caminho' })).toHaveTextContent('Projeto / Pesquisa inicial / TikTok')
    expect(screen.queryByText(/^Coletado /)).not.toBeInTheDocument()
    const research = screen.getByRole('region', { name: 'Pesquisa inicial' })
    expect(within(research).getByText(NOT_COLLECTED)).toBeInTheDocument()
    expect(within(research).getByRole('link', { name: 'Voltar ao projeto' })).toHaveAttribute(
      'href',
      `/projects/${PROJECT_ID}`,
    )
    expect(getQueryNumbers()).toHaveLength(33)
    expect(getPromptText().getByRole('button', { name: 'Copiar prompt' })).toBeInTheDocument()
  })

  it('shows the channel failure in the initial research and tries again', async () => {
    let isFailing = true
    const { user } = renderPage({ [channelRoute]: () => (isFailing ? serverError : { body: analysis }) })

    const alert = await screen.findByRole('alert')

    expect(alert).toHaveTextContent('Não foi possível carregar o canal.')
    expect(screen.getByRole('heading', { level: 1, name: 'TikTok' })).toBeInTheDocument()
    expect(screen.queryByText(/^Coletado /)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: COPY_SCRIPT })).toBeInTheDocument()

    isFailing = false
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByLabelText('Nota 7 de 10')).toBeInTheDocument()
    expect(screen.getAllByText(/^Coletado /)).toHaveLength(1)
  })

  it('settles when the competitors fail instead of reloading forever', async () => {
    const { requestsTo } = renderPage({ [competitorsRoute]: serverError })

    expect(await screen.findByLabelText('Nota 7 de 10')).toBeInTheDocument()
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(screen.getByRole('button', { name: COPY_SCRIPT })).toBeInTheDocument()
    expect(requestsTo('GET', API_ROUTES.competitors.list(PROJECT_ID)).length).toBeLessThan(4)
  })

  it('opens with the small prompt above the script while there is no round', async () => {
    renderPage()

    const script = await findScript()
    const start = getPromptText()

    expect(within(getStatusBar()).getByText('ainda sem rodada')).toBeInTheDocument()
    expect(start.getByText(NO_ROUND_NOTE)).toBeInTheDocument()
    expect(start.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      '1Faça as consultas do roteiro.',
      '2Copie o prompt.',
      '3Cole no Claude com as anotações.',
    ])
    expect(start.getByRole('button', { name: '▸ Ver o prompt' })).toHaveAttribute('aria-expanded', 'false')
    const copy = start.getByRole('button', { name: 'Copiar prompt' })
    expect(copy.compareDocumentPosition(script) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('opens, closes and, when the clipboard refuses, opens the prompt by itself', async () => {
    const { user, writeText } = renderPage()
    await findScript()
    const start = getPromptText()

    await user.click(start.getByRole('button', { name: '▸ Ver o prompt' }))
    await user.click(start.getByRole('button', { name: '▾ Ocultar o prompt' }))
    expect(start.getByRole('button', { name: '▸ Ver o prompt' })).toHaveAttribute('aria-expanded', 'false')

    writeText.mockRejectedValue(new Error('denied'))
    await user.click(start.getByRole('button', { name: 'Copiar prompt' }))

    expect(await start.findByRole('alert')).toHaveTextContent('Não foi possível copiar')
    expect(start.getByRole('button', { name: '▾ Ocultar o prompt' })).toHaveAttribute('aria-expanded', 'true')
  })

  it.each([
    ['the script', COPY_SCRIPT, buildResearchScript()],
    ['a block', `Copiar o bloco ${FIRST_BLOCK.title}`, buildBlockScript(FIRST_BLOCK)],
    ['the prompt', 'Copiar prompt', buildAnalysisPrompt({ projectId: PROJECT_ID, apiUrl: API_URL })],
  ])('copies %s and confirms it', async (_, label, text) => {
    const { user, writeText } = renderPage()
    await findScript()

    const button = screen.getByRole('button', { name: label })
    await user.click(button)

    expect(writeText).toHaveBeenCalledWith(text)
    expect(button).toHaveTextContent('Copiado')
  })

  it('numbers the queries from 1 to 33 and shows the sheet of an open line', async () => {
    const { user } = renderPage()
    await findScript()

    expect(getQueryNumbers()).toEqual(Array.from({ length: 33 }, (_, index) => index + 1))

    await user.click(screen.getByRole('button', { name: `Modelo da consulta 1 de ${FIRST_BLOCK.title}` }))

    const region = screen.getByRole('region', { name: FIRST_BLOCK.title })
    expect(within(region).getByText('Modelo para preencher com as suas palavras')).toBeInTheDocument()
    expect(region.querySelector('td pre')?.textContent).toBe(buildBlockSheets(FIRST_BLOCK))
  })

  it('tells the last round and keeps only the copy of the prompt at the top', async () => {
    const older = { ...round, id: 'r1', collectedAt: '2026-02-01T12:00:00.000Z', done: 3 }
    const { user, writeText } = renderPage({ [roundsRoute]: { body: { rounds: [round, older] } } })
    await findScript()

    expect(within(getStatusBar()).getByText('última rodada: 10 mar, 12 de 33 consultas')).toBeInTheDocument()
    const start = within(screen.getByRole('region', { name: 'Começo' }))
    expect(start.getByText(NOT_READY)).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: START_TITLE })).not.toBeInTheDocument()
    expect(screen.queryByText(NO_ROUND_NOTE)).not.toBeInTheDocument()
    expect(screen.queryByText('Cole no Claude com as anotações.')).not.toBeInTheDocument()

    await user.click(start.getByRole('button', { name: 'Copiar prompt' }))

    expect(writeText).toHaveBeenCalledWith(buildAnalysisPrompt({ projectId: PROJECT_ID, apiUrl: API_URL }))
  })

  it('tells that the rounds could not be read and tries again', async () => {
    let isFailing = true
    const { user } = renderPage({
      [roundsRoute]: () => (isFailing ? serverError : { body: { rounds: [] } }),
    })
    await findScript()

    expect(within(getStatusBar()).getByText('não foi possível ver as rodadas')).toBeInTheDocument()
    expect(getPromptText().getByRole('button', { name: 'Copiar prompt' })).toBeInTheDocument()
    expect(screen.queryByText(NO_ROUND_NOTE)).not.toBeInTheDocument()

    isFailing = false
    await user.click(within(getStatusBar()).getByRole('button', { name: 'Tentar de novo' }))

    expect(await within(getStatusBar()).findByText('ainda sem rodada')).toBeInTheDocument()
    expect(getPromptText().getByText(NO_ROUND_NOTE)).toBeInTheDocument()
  })
})
