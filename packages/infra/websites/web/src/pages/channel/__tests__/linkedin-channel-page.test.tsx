import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Channel, FindingAspect, FindingKind, type ChannelAnalysis } from '@/api/models/channel-analysis'
import { CompetitorApproval, CompetitorRole, type CompetitorsList } from '@/api/models/competitor'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { ChannelPage } from '@/pages/channel/page'
import { buildCompetitorData, buildPost } from '@/pages/channel/linkedin/utils/__tests__/linkedin-factory'

const PROJECT_ID = 'p1'
const SEAL_TEXT = 'Pesquisa avançada · Grok bot'
const COMPETITOR_NAME = 'Alfa Pesquisa'

const projectRoute = `GET ${API_ROUTES.projects.detail(PROJECT_ID)}`
const channelRoute = (channel: string) => `GET ${API_ROUTES.channels.detail(PROJECT_ID, channel)}`
const competitorsRoute = `GET ${API_ROUTES.competitors.list(PROJECT_ID)}`
const linkedinAnalysisRoute = `GET ${API_ROUTES.linkedinAnalysis.detail(PROJECT_ID)}`
const linkedinListRoute = `GET ${API_ROUTES.linkedinCompetitors.list(PROJECT_ID)}`
const linkedinDetailRoute = `GET ${API_ROUTES.linkedinCompetitors.detail(PROJECT_ID, COMPETITOR_NAME)}`

const competitorsList: CompetitorsList = {
  approval: CompetitorApproval.APPROVED,
  competitors: [
    {
      id: 'alfa',
      name: COMPETITOR_NAME,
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

const summary = {
  name: COMPETITOR_NAME,
  normalizedName: 'alfa pesquisa',
  status: 'complete',
  followers: 18400,
  collectedAt: '2026-12-05T14:30:00.000Z',
  postCount: 1,
}

const analysis: ChannelAnalysis = {
  channel: Channel.LINKEDIN,
  partial: false,
  score: 7,
  rationale: 'Canal de peso médio para o projeto.',
  bestContent: {
    type: 'Carrossel de checklist',
    evidence: 'Carrossel com 1.240 reações.',
    basis: FindingKind.FACT,
  },
  findings: [
    {
      competitor: COMPETITOR_NAME,
      aspect: FindingAspect.FORMAT,
      kind: FindingKind.FACT,
      statement: 'Carrossel rende mais.',
      url: 'https://www.linkedin.com/feed/update/urn:li:activity:7000000000000000101/',
      excerpt: 'Você ainda valida hipótese só com entrevista?',
      tool: 'grok-bot',
    },
  ],
  collectedAt: '2026-12-06T12:00:00.000Z',
}

const notCollected = { status: 404, body: { error: { code: 'ANALYSIS_NOT_FOUND', message: 'Sem coleta' } } }

function renderPage(routes: MockRoutes, channel = 'linkedin') {
  const api = mockApi({
    [projectRoute]: { body: { id: PROJECT_ID, name: 'Bancada' } },
    [competitorsRoute]: { body: competitorsList },
    [linkedinAnalysisRoute]: {
      status: 404,
      body: { error: { code: 'LINKEDIN_ANALYSIS_NOT_FOUND', message: 'A análise ainda não foi gravada.' } },
    },
    ...routes,
  })
  const view = renderWithProviders(<ChannelPage />, {
    initialEntry: `/projects/${PROJECT_ID}/channels/${channel}`,
    routePath: '/projects/:projectId/channels/:channel',
  })
  return { ...view, ...api }
}

const findPanel = () => screen.findByRole('region', { name: 'Status da pesquisa e próximo passo' })

function expectInDocumentOrder(...elements: Element[]) {
  elements.slice(1).forEach((element, index) => {
    expect(elements[index]!.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
}

describe('linkedin channel page', () => {
  it('puts the step cards between the title and the collection line', async () => {
    renderPage({ [channelRoute('linkedin')]: { body: analysis } })

    const panel = await findPanel()
    const collectionLine = await screen.findByText(/^Coletado /)

    expectInDocumentOrder(screen.getByRole('heading', { level: 1 }), panel, collectionLine)
  })

  it('shows the path, the title with the seal, the step cards and the empty sentence when nothing was collected', async () => {
    renderPage({ [channelRoute('linkedin')]: notCollected })

    const sentence = await screen.findByText('Nenhuma pesquisa avançada do LinkedIn gravada ainda.')
    const panel = await findPanel()
    const heading = screen.getByRole('heading', { level: 1 })

    expect(within(heading).getByText(SEAL_TEXT)).toBeInTheDocument()
    expectInDocumentOrder(screen.getByRole('navigation', { name: 'Caminho' }), heading, panel, sentence)
  })

  it('shows the origin seal inside the title and the competitor tabs when the synthesis and the posts are saved', async () => {
    renderPage({
      [channelRoute('linkedin')]: { body: analysis },
      [linkedinListRoute]: { body: { competitors: [summary] } },
      [linkedinDetailRoute]: { body: buildCompetitorData() },
    })

    const heading = await screen.findByRole('heading', { level: 1, name: /LinkedIn/ })

    expect(heading).toHaveTextContent(SEAL_TEXT)
    expect(await screen.findByRole('navigation', { name: 'Visão geral ou um concorrente' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: COMPETITOR_NAME })).toBeInTheDocument()
  })

  it('opens the competitor tab with the saved posts', async () => {
    const { user } = renderPage({
      [channelRoute('linkedin')]: { body: analysis },
      [linkedinListRoute]: { body: { competitors: [summary] } },
      [linkedinDetailRoute]: { body: buildCompetitorData() },
    })

    await user.click(await screen.findByRole('button', { name: COMPETITOR_NAME }))

    expect(screen.getByRole('button', { name: COMPETITOR_NAME })).toHaveAttribute('aria-pressed', 'true')
    expect(await screen.findByRole('heading', { level: 3, name: 'Posts lidos' })).toBeInTheDocument()
  })

  it('ends the full text with the ellipsis and keeps the warning and the link when the post was cut by the app limit', async () => {
    const truncatedPost = buildPost({ text: `Título do post cortado. ${'a'.repeat(1476)}`, textTruncated: true })
    const { user } = renderPage({
      [channelRoute('linkedin')]: { body: analysis },
      [linkedinListRoute]: { body: { competitors: [summary] } },
      [linkedinDetailRoute]: { body: buildCompetitorData({ posts: [truncatedPost] }) },
    })

    await user.click(await screen.findByRole('button', { name: COMPETITOR_NAME }))
    await user.click(await screen.findByRole('button', { name: 'Título do post cortado.' }))

    const fullText = screen.getByText(/^Título do post cortado\. a+…$/)
    expect(fullText.textContent).toHaveLength(1501)
    expect(screen.getByText(/Texto cortado no limite do app/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'abrir o post no LinkedIn' })).toHaveAttribute('href', truncatedPost.url)
  })

  it('shows that the posts were not saved, without error, when the list of competitors is empty', async () => {
    renderPage({
      [channelRoute('linkedin')]: { body: analysis },
      [linkedinListRoute]: { body: { competitors: [] } },
    })

    expect(await screen.findByText('Os posts dos concorrentes não foram gravados nesta coleta.')).toBeInTheDocument()
    expect(screen.getByLabelText('Nota 7 de 10')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Visão geral ou um concorrente' })).not.toBeInTheDocument()
  })

  it('shows that there is no advanced research and does not point to the project page', async () => {
    renderPage({
      [channelRoute('linkedin')]: notCollected,
      [linkedinListRoute]: { body: { competitors: [] } },
    })

    expect(await screen.findByText('Nenhuma pesquisa avançada do LinkedIn gravada ainda.')).toBeInTheDocument()
    expect(screen.queryByText(/página do projeto/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar ao projeto' })).toHaveAttribute('href', `/projects/${PROJECT_ID}`)
  })

  it('keeps another channel without the seal and without tabs', async () => {
    renderPage({ [channelRoute('instagram')]: { body: { ...analysis, channel: Channel.INSTAGRAM } } }, 'instagram')

    expect(await screen.findByRole('heading', { level: 1, name: 'Instagram' })).toBeInTheDocument()
    expect(screen.queryByText(SEAL_TEXT)).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Visão geral ou um concorrente' })).not.toBeInTheDocument()
  })
  it('shows the link of a hypothesis, still marked as one', async () => {
    const hypothesis = {
      competitor: COMPETITOR_NAME,
      aspect: FindingAspect.TOPIC,
      kind: FindingKind.HYPOTHESIS,
      statement: 'Parecem falar com pesquisadores.',
      url: 'https://alfa.example/sobre',
      excerpt: null,
      tool: null,
    }
    renderPage({
      [channelRoute('linkedin')]: { body: { ...analysis, findings: [...analysis.findings, hypothesis] } },
      [linkedinListRoute]: { body: { competitors: [] } },
    })

    const block = await screen.findByRole('region', { name: 'Assunto' })

    expect(within(block).getByText('Hipótese')).toBeInTheDocument()
    expect(within(block).getByRole('link')).toHaveAttribute('href', hypothesis.url)
  })
})
