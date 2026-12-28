import { act, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Channel, FindingAspect, FindingKind, type ChannelAnalysis } from '@/api/models/channel-analysis'
import { CompetitorApproval, CompetitorRole, type CompetitorsList } from '@/api/models/competitor'
import { API_ROUTES } from '@/api/routes'
import {
  holdReply,
  holdSecondReply,
  holdThirdReply,
  letQueriesRender,
  regainWindowFocus,
} from '@/__tests__/utils/hold-second-reply'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { LinkedinChannelPage } from '@/pages/linkedin/page'
import { buildAnalysis } from '@/pages/linkedin/utils/__tests__/analysis-factory'
import { buildCompetitorData, buildPost } from '@/pages/linkedin/utils/__tests__/linkedin-factory'

const PROJECT_ID = 'p1'
const SEAL_TEXT = 'Pesquisa avançada · Grok bot'
const COMPETITOR_NAME = 'Alfa Pesquisa'
const EMPTY_SENTENCE = 'Nenhuma pesquisa avançada do LinkedIn gravada ainda.'
const POSTS_NOT_SAVED_SENTENCE = 'Os posts dos concorrentes não foram gravados nesta coleta.'
const COMPETITOR_TABS_NAME = 'Visão geral ou um concorrente'

const projectRoute = `GET ${API_ROUTES.projects.detail(PROJECT_ID)}`
const channelRoute = `GET ${API_ROUTES.channels.detail(PROJECT_ID, Channel.LINKEDIN)}`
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
const failure = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } }
const savedCollection: MockRoutes = {
  [linkedinListRoute]: { body: { competitors: [summary] } },
  [linkedinDetailRoute]: { body: buildCompetitorData() },
}
const noCollection: MockRoutes = { [linkedinListRoute]: { body: { competitors: [] } } }

function failOnce(body: unknown) {
  let calls = 0
  return () => {
    calls += 1
    return calls === 1 ? failure : { body }
  }
}

function renderPage(routes: MockRoutes, tab = '') {
  const api = mockApi({
    [projectRoute]: { body: { id: PROJECT_ID, name: 'Bancada' } },
    [competitorsRoute]: { body: competitorsList },
    [linkedinAnalysisRoute]: {
      status: 404,
      body: { error: { code: 'LINKEDIN_ANALYSIS_NOT_FOUND', message: 'A análise ainda não foi gravada.' } },
    },
    ...routes,
  })
  const view = renderWithProviders(<LinkedinChannelPage />, {
    initialEntry: `/projects/${PROJECT_ID}/channels/linkedin${tab && `/${tab}`}`,
    routePath: '/projects/:projectId/channels/linkedin/:tab?',
  })
  return { ...view, ...api }
}

const renderInitialTab = (routes: MockRoutes) => renderPage(routes, 'pesquisa-inicial')

const findPanel = () => screen.findByRole('region', { name: 'Status da pesquisa e próximo passo' })
const findTabs = () => screen.findByRole('navigation', { name: 'Abas do LinkedIn' })

function expectInDocumentOrder(...elements: Element[]) {
  elements.slice(1).forEach((element, index) => {
    expect(elements[index]!.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
}

describe('linkedin channel page', () => {
  it('puts the tabs and the step cards between the title and the analysis chapter', async () => {
    const { user } = renderPage({ [channelRoute]: { body: analysis }, ...savedCollection })

    const chapter = await screen.findByRole('region', { name: 'Análise' })

    expectInDocumentOrder(
      screen.getByRole('heading', { level: 1 }),
      await findTabs(),
      await findPanel(),
      chapter,
    )

    await user.click(screen.getByRole('link', { name: 'Pesquisa inicial' }))

    expect(await screen.findByText(/^Coletado /)).toBeInTheDocument()
  })

  it('shows the title with the seal, the tabs, the step cards and the empty sentence when nothing was collected', async () => {
    renderPage({ [channelRoute]: notCollected, ...noCollection })

    const sentence = await screen.findByText(EMPTY_SENTENCE)
    const heading = screen.getByRole('heading', { level: 1 })

    expect(within(heading).getByText(SEAL_TEXT)).toBeInTheDocument()
    expectInDocumentOrder(heading, await findTabs(), await findPanel(), sentence)
    expect(screen.queryByRole('link', { name: 'Voltar ao projeto' })).not.toBeInTheDocument()
    expect(screen.queryByText(/página do projeto/)).not.toBeInTheDocument()
  })

  it('opens the advanced research with the competitors when the initial research was not collected', async () => {
    renderPage({ [channelRoute]: notCollected, ...savedCollection })

    expect(await screen.findByRole('navigation', { name: COMPETITOR_TABS_NAME })).toBeInTheDocument()
    expect(screen.queryByText(EMPTY_SENTENCE)).not.toBeInTheDocument()
  })

  it('shows the saved analysis when there is no initial research and no collection', async () => {
    renderPage({
      [channelRoute]: notCollected,
      [linkedinAnalysisRoute]: { body: buildAnalysis() },
      ...noCollection,
    })

    const chapter = await screen.findByRole('region', { name: 'Análise' })

    expect(await within(chapter).findByText(/feita no Claude Code/)).toBeInTheDocument()
    expect(screen.queryByText(EMPTY_SENTENCE)).not.toBeInTheDocument()
  })

  it('shows the empty sentence, without the score, when only the initial research was collected', async () => {
    renderPage({ [channelRoute]: { body: analysis }, ...noCollection })

    expect(await screen.findByText(EMPTY_SENTENCE)).toBeInTheDocument()
    expect(await findPanel()).toBeInTheDocument()
    expect(screen.queryByLabelText('Nota 7 de 10')).not.toBeInTheDocument()
    expect(screen.queryByText(POSTS_NOT_SAVED_SENTENCE)).not.toBeInTheDocument()
  })

  it.each([
    { source: 'collections', routes: { ...noCollection, [linkedinListRoute]: failOnce({ competitors: [summary] }) } },
    { source: 'competitors', routes: { ...savedCollection, [competitorsRoute]: failOnce(competitorsList) } },
  ])('offers to try again, without denying the saved data, when the $source fail to load', async ({ routes }) => {
    const { user } = renderPage({
      [channelRoute]: notCollected,
      [linkedinDetailRoute]: { body: buildCompetitorData() },
      ...routes,
    })

    const retry = await screen.findByRole('button', { name: 'Tentar de novo' })

    expect(screen.queryByText(EMPTY_SENTENCE)).not.toBeInTheDocument()
    expect(screen.queryByText(POSTS_NOT_SAVED_SENTENCE)).not.toBeInTheDocument()

    await user.click(retry)

    expect(await screen.findByRole('navigation', { name: COMPETITOR_TABS_NAME })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: COMPETITOR_NAME })).toBeInTheDocument()
  })

  it('shows the origin seal inside the title and the competitor tabs when the analysis posts are saved', async () => {
    renderPage({ [channelRoute]: { body: analysis }, ...savedCollection })

    expect(await screen.findByRole('navigation', { name: COMPETITOR_TABS_NAME })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: /LinkedIn/ })).toHaveTextContent(SEAL_TEXT)
    expect(screen.getByRole('button', { name: COMPETITOR_NAME })).toBeInTheDocument()
  })

  it('opens the competitor tab with the saved posts', async () => {
    const { user } = renderPage({ [channelRoute]: { body: analysis }, ...savedCollection })

    await user.click(await screen.findByRole('button', { name: COMPETITOR_NAME }))

    expect(screen.getByRole('button', { name: COMPETITOR_NAME })).toHaveAttribute('aria-pressed', 'true')
    expect(await screen.findByRole('heading', { level: 3, name: 'Posts lidos' })).toBeInTheDocument()
  })

  it('ends the full text with the ellipsis and keeps the warning and the link when the post was cut by the app limit', async () => {
    const truncatedPost = buildPost({ text: `Título do post cortado. ${'a'.repeat(1476)}`, textTruncated: true })
    const { user } = renderPage({
      [channelRoute]: { body: analysis },
      ...savedCollection,
      [linkedinDetailRoute]: { body: buildCompetitorData({ posts: [truncatedPost] }) },
    })

    await user.click(await screen.findByRole('button', { name: COMPETITOR_NAME }))
    await user.click(await screen.findByRole('button', { name: 'Título do post cortado.' }))

    const fullText = screen.getByText(/^Título do post cortado\. a+…$/)
    expect(fullText.textContent).toHaveLength(1501)
    expect(screen.getByText(/Texto cortado no limite do app/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'abrir o post no LinkedIn' })).toHaveAttribute('href', truncatedPost.url)
  })

  it('shows that the posts were not saved, without error, when there is an analysis and no collection', async () => {
    renderPage({
      [channelRoute]: { body: analysis },
      [linkedinAnalysisRoute]: { body: buildAnalysis() },
      ...noCollection,
    })

    expect(await screen.findByText(POSTS_NOT_SAVED_SENTENCE)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: COMPETITOR_TABS_NAME })).not.toBeInTheDocument()
  })

  it('shows the supporting post under the finding of the initial research', async () => {
    renderInitialTab({ [channelRoute]: { body: analysis }, ...savedCollection })

    expect(await screen.findByText('Post que sustenta')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'ver o texto completo' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nota 7 de 10')).toBeInTheDocument()
  })

  it('keeps the finding with its excerpt and link when the collections fail on the initial research', async () => {
    renderInitialTab({ [channelRoute]: { body: analysis }, [linkedinListRoute]: failure })

    const block = await screen.findByRole('region', { name: 'Formato' })

    expect(within(block).getByRole('link')).toHaveAttribute('href', analysis.findings[0]!.url)
    expect(within(block).getByText(new RegExp('Você ainda valida hipótese'))).toBeInTheDocument()
    expect(screen.queryByText('Post que sustenta')).not.toBeInTheDocument()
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
    renderInitialTab({
      [channelRoute]: { body: { ...analysis, findings: [...analysis.findings, hypothesis] } },
      ...noCollection,
    })

    const block = await screen.findByRole('region', { name: 'Assunto' })

    expect(within(block).getByText('Hipótese')).toBeInTheDocument()
    expect(within(block).getByRole('link')).toHaveAttribute('href', hypothesis.url)
  })

  it.each([
    { situation: 'nothing was collected', channel: notCollected },
    { situation: 'only the initial research was collected', channel: { body: analysis } },
  ])('keeps the step cards, the sentence and the open prompt when the window regains focus and $situation', async ({ channel }) => {
    const secondReply = holdSecondReply({
      status: 404,
      body: { error: { code: 'LINKEDIN_ANALYSIS_NOT_FOUND', message: 'A análise ainda não foi gravada.' } },
    })
    const { user, queryClient, requestsTo } = renderPage({
      [channelRoute]: channel,
      [linkedinAnalysisRoute]: secondReply.handler,
      ...noCollection,
    })

    const sentence = await screen.findByText(EMPTY_SENTENCE)
    const panel = await findPanel()
    await user.click(within(panel).getByText('Ver prompt'))
    const prompt = within(panel).getByText('Ver prompt').closest('details')
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))

    await act(async () => {
      window.dispatchEvent(new Event('visibilitychange'))
      await letQueriesRender()
    })

    expect(requestsTo('GET', API_ROUTES.linkedinAnalysis.detail(PROJECT_ID))).toHaveLength(2)
    expect(screen.getByText(EMPTY_SENTENCE)).toBe(sentence)
    expect(prompt).toHaveAttribute('open')

    secondReply.release()
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
    expect(screen.getByText(EMPTY_SENTENCE)).toBe(sentence)
    expect(await findPanel()).toBe(panel)
    expect(prompt).toBeInTheDocument()
    expect(prompt).toHaveAttribute('open')
  })

  it('shows the analysis error, not the empty sentence, when the analysis fails and nothing was collected', async () => {
    renderPage({ [channelRoute]: notCollected, [linkedinAnalysisRoute]: failure, ...noCollection })

    expect(await screen.findByText('Não foi possível carregar a análise.')).toBeInTheDocument()
    expect(screen.queryByText(EMPTY_SENTENCE)).not.toBeInTheDocument()
  })

  it('shows that it is trying again after an analysis not saved yet failed to be asked again', async () => {
    const thirdReply = holdThirdReply(
      { status: 404, body: { error: { code: 'LINKEDIN_ANALYSIS_NOT_FOUND', message: 'Sem análise' } } },
      failure,
    )
    const { user, queryClient } = renderPage({
      [channelRoute]: { body: analysis },
      [linkedinAnalysisRoute]: thirdReply.handler,
      ...noCollection,
    })
    await findPanel()
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
    await regainWindowFocus()
    const retry = await screen.findByRole('button', { name: 'Tentar de novo' })

    await user.click(retry)
    await act(letQueriesRender)

    expect(retry).toBeInTheDocument()
    expect(retry).toHaveTextContent('Tentando de novo…')

    thirdReply.release()

    await waitFor(() => expect(retry).toHaveTextContent('Tentar de novo'))
  })

  it('keeps the competitors that loaded and offers to try again for the one that failed', async () => {
    const otherName = 'Beta Pesquisa'
    const otherSummary = { ...summary, name: otherName, normalizedName: 'beta pesquisa' }
    const otherCompetitor = { ...competitorsList.competitors[0]!, id: 'beta', name: otherName }
    const { user } = renderPage({
      [channelRoute]: notCollected,
      [competitorsRoute]: { body: { ...competitorsList, competitors: [...competitorsList.competitors, otherCompetitor] } },
      [linkedinListRoute]: { body: { competitors: [summary, otherSummary] } },
      [linkedinDetailRoute]: { body: buildCompetitorData() },
      [`GET ${API_ROUTES.linkedinCompetitors.detail(PROJECT_ID, otherName)}`]: failOnce(
        buildCompetitorData({ name: otherName, normalizedName: otherSummary.normalizedName }),
      ),
    })

    expect(await screen.findByText('Alguns concorrentes não carregaram')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: COMPETITOR_NAME })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: otherName })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByRole('button', { name: otherName })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: COMPETITOR_NAME })).toBeInTheDocument()
    expect(screen.queryByText('Alguns concorrentes não carregaram')).not.toBeInTheDocument()
  })

  const otherName = 'Beta Pesquisa'
  const otherSummary = { ...summary, name: otherName, normalizedName: 'beta pesquisa' }
  const otherCompetitor = { ...competitorsList.competitors[0]!, id: 'beta', name: otherName }
  const otherDetailRoute = `GET ${API_ROUTES.linkedinCompetitors.detail(PROJECT_ID, otherName)}`
  const otherData = buildCompetitorData({ name: otherName, normalizedName: otherSummary.normalizedName })
  const twoCompetitors: MockRoutes = {
    [channelRoute]: notCollected,
    [competitorsRoute]: { body: { ...competitorsList, competitors: [...competitorsList.competitors, otherCompetitor] } },
    [linkedinListRoute]: { body: { competitors: [summary, otherSummary] } },
    [linkedinDetailRoute]: { body: buildCompetitorData() },
  }
  const postsNotFound = { status: 404, body: { error: { code: 'LINKEDIN_POSTS_NOT_FOUND', message: 'Sem posts' } } }
  const queryLoadingPage = () => screen.queryByText('Carregando canal...')

  it.each([
    { trigger: 'Tentar de novo' },
    { trigger: 'window focus' },
  ])('keeps the chosen competitor tab and the notice while it asks again for the one that failed, after $trigger', async ({ trigger }) => {
    const secondReply = holdSecondReply(failure, { body: otherData })
    const { user, queryClient, requestsTo } = renderPage({ ...twoCompetitors, [otherDetailRoute]: secondReply.handler })
    const notice = await screen.findByText('Alguns concorrentes não carregaram')
    const chosenTab = screen.getByRole('button', { name: COMPETITOR_NAME })
    await user.click(chosenTab)
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))

    if (trigger === 'Tentar de novo') {
      await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
      await act(letQueriesRender)
    } else {
      await regainWindowFocus()
    }

    expect(requestsTo('GET', API_ROUTES.linkedinCompetitors.detail(PROJECT_ID, otherName))).toHaveLength(2)
    expect(queryLoadingPage()).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: COMPETITOR_NAME })).toBe(chosenTab)
    expect(chosenTab).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Alguns concorrentes não carregaram')).toBe(notice)
    expect(screen.getByRole('button', { name: 'Tentando de novo…' })).toBeInTheDocument()

    secondReply.release()

    expect(await screen.findByRole('button', { name: otherName })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: COMPETITOR_NAME })).toBe(chosenTab)
    expect(chosenTab).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText('Alguns concorrentes não carregaram')).not.toBeInTheDocument()
  })

  it('keeps the error, without saying the posts were not saved, while it asks again for the only competitor', async () => {
    const secondReply = holdSecondReply(failure, { body: buildCompetitorData() })
    const { user } = renderPage({
      [channelRoute]: notCollected,
      ...savedCollection,
      [linkedinDetailRoute]: secondReply.handler,
    })
    const retry = await screen.findByRole('button', { name: 'Tentar de novo' })

    await user.click(retry)
    await act(letQueriesRender)

    expect(queryLoadingPage()).not.toBeInTheDocument()
    expect(retry).toBeInTheDocument()
    expect(retry).toHaveTextContent('Tentando de novo…')
    expect(screen.queryByText(POSTS_NOT_SAVED_SENTENCE)).not.toBeInTheDocument()
    expect(screen.queryByText(EMPTY_SENTENCE)).not.toBeInTheDocument()

    secondReply.release()

    expect(await screen.findByRole('navigation', { name: COMPETITOR_TABS_NAME })).toBeInTheDocument()
  })

  it('offers to try again once more, on the chosen tab, when the new attempt also fails', async () => {
    const secondReply = holdSecondReply(failure)
    const { user } = renderPage({ ...twoCompetitors, [otherDetailRoute]: secondReply.handler })
    const notice = await screen.findByText('Alguns concorrentes não carregaram')
    const chosenTab = screen.getByRole('button', { name: COMPETITOR_NAME })
    await user.click(chosenTab)
    const retry = screen.getByRole('button', { name: 'Tentar de novo' })

    await user.click(retry)
    await act(letQueriesRender)

    expect(retry).toHaveTextContent('Tentando de novo…')

    secondReply.release()

    await waitFor(() => expect(retry).toHaveTextContent('Tentar de novo'))
    expect(screen.getByText('Alguns concorrentes não carregaram')).toBe(notice)
    expect(screen.getByRole('button', { name: COMPETITOR_NAME })).toBe(chosenTab)
    expect(chosenTab).toHaveAttribute('aria-pressed', 'true')
  })

  it('keeps the page when the window regains focus and the posts of a competitor were not saved', async () => {
    const secondReply = holdSecondReply(postsNotFound)
    const { queryClient, requestsTo } = renderPage({ ...twoCompetitors, [otherDetailRoute]: secondReply.handler })
    const tabs = await screen.findByRole('navigation', { name: COMPETITOR_TABS_NAME })
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))

    await regainWindowFocus()

    expect(requestsTo('GET', API_ROUTES.linkedinCompetitors.detail(PROJECT_ID, otherName))).toHaveLength(2)
    expect(queryLoadingPage()).not.toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: COMPETITOR_TABS_NAME })).toBe(tabs)
    expect(screen.queryByText('Alguns concorrentes não carregaram')).not.toBeInTheDocument()
    secondReply.release()
  })

  it.each([
    { situation: 'the server fails', reply: failure },
    {
      situation: 'the project does not exist',
      reply: { status: 404, body: { error: { code: 'PROJECT_NOT_FOUND', message: 'Sem projeto' } } },
    },
  ])('treats a competitor detail as error when $situation', async ({ reply }) => {
    renderPage({ [channelRoute]: notCollected, ...savedCollection, [linkedinDetailRoute]: reply })

    expect(await screen.findByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
    expect(screen.queryByText(EMPTY_SENTENCE)).not.toBeInTheDocument()
    expect(screen.queryByText(POSTS_NOT_SAVED_SENTENCE)).not.toBeInTheDocument()
  })

  it.each([
    { situation: 'nothing was collected', channel: notCollected, trigger: 'Tentar de novo' },
    { situation: 'only the initial research was collected', channel: { body: analysis }, trigger: 'Tentar de novo' },
    { situation: 'nothing was collected', channel: notCollected, trigger: 'window focus' },
  ])('keeps the step cards while it asks again for a failed analysis, $situation, after $trigger', async ({ channel, trigger }) => {
    const secondReply = holdSecondReply(failure)
    const { user, queryClient, requestsTo } = renderPage({
      [channelRoute]: channel,
      [linkedinAnalysisRoute]: secondReply.handler,
      ...noCollection,
    })
    const message = await screen.findByText('Não foi possível carregar a análise.')
    const panel = await findPanel()
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))

    if (trigger === 'Tentar de novo') {
      await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
      await act(letQueriesRender)
    } else {
      await regainWindowFocus()
    }

    expect(requestsTo('GET', API_ROUTES.linkedinAnalysis.detail(PROJECT_ID))).toHaveLength(2)
    expect(queryLoadingPage()).not.toBeInTheDocument()
    expect(panel).toBeInTheDocument()
    expect(message).not.toBeInTheDocument()
    expect(screen.getByText('Carregando a análise…')).toBeInTheDocument()

    secondReply.release()

    expect(await screen.findByText('Não foi possível carregar a análise.')).toBeInTheDocument()
    expect(await findPanel()).toBe(panel)
  })
})

describe('asking again for a list that failed on the LinkedIn page', () => {
  const countsRoute = `GET ${API_ROUTES.researchMaterials.counts(PROJECT_ID, 'linkedin')}`
  const material: MockRoutes = { [countsRoute]: { body: { counts: [{ kind: 'page', count: 2 }] } } }
  const channelErrorSentence = 'Não foi possível carregar o canal.'
  const failedLists = [
    {
      list: 'approved competitors',
      route: competitorsRoute,
      path: API_ROUTES.competitors.list(PROJECT_ID),
      recovered: { body: competitorsList },
    },
    {
      list: 'collections',
      route: linkedinListRoute,
      path: API_ROUTES.linkedinCompetitors.list(PROJECT_ID),
      recovered: { body: { competitors: [summary] } },
    },
  ]
  const queryLoadingPage = () => screen.queryByText('Carregando canal...')

  async function openMaterial(user: ReturnType<typeof renderPage>['user']) {
    const toggle = await screen.findByRole('button', { name: 'Material coletado' })
    await user.click(toggle)
    return toggle
  }

  it.each(failedLists.flatMap((failed) => [
    { ...failed, trigger: 'Tentar de novo' },
    { ...failed, trigger: 'window focus' },
  ]))(
    'keeps the error, the trying signal and the open material while it asks again for the $list, after $trigger',
    async ({ route, path, recovered, trigger }) => {
      const secondReply = holdSecondReply(failure, recovered)
      const { user, queryClient, requestsTo } = renderPage({
        [channelRoute]: notCollected,
        ...savedCollection,
        ...material,
        [route]: secondReply.handler,
      })
      const message = await screen.findByText(channelErrorSentence)
      const tabs = await findTabs()
      const toggle = await openMaterial(user)
      const retry = within(message.parentElement!).getByRole('button', { name: 'Tentar de novo' })
      await waitFor(() => expect(queryClient.isFetching()).toBe(0))

      if (trigger === 'Tentar de novo') {
        await user.click(retry)
        await act(letQueriesRender)
      } else {
        await regainWindowFocus()
      }

      expect(requestsTo('GET', path)).toHaveLength(2)
      expect(queryLoadingPage()).not.toBeInTheDocument()
      expect(screen.getByText(channelErrorSentence)).toBe(message)
      expect(retry).toHaveTextContent('Tentando de novo…')
      expect(screen.getByRole('navigation', { name: 'Abas do LinkedIn' })).toBe(tabs)
      expect(screen.getByRole('button', { name: 'Material coletado' })).toBe(toggle)
      expect(toggle).toHaveAttribute('aria-expanded', 'true')

      secondReply.release()

      expect(await screen.findByRole('navigation', { name: COMPETITOR_TABS_NAME })).toBeInTheDocument()
      expect(screen.queryByText(channelErrorSentence)).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Material coletado' })).toBe(toggle)
      expect(toggle).toHaveAttribute('aria-expanded', 'true')
    },
  )

  it('keeps the error, the trying signal and the open material while the details load after the collections come back', async () => {
    const listReply = holdSecondReply(failure, { body: { competitors: [summary] } })
    const detailReply = holdReply({ body: buildCompetitorData() })
    const { user, requestsTo } = renderPage({
      [channelRoute]: notCollected,
      ...material,
      [linkedinListRoute]: listReply.handler,
      [linkedinDetailRoute]: detailReply.handler,
    })
    const message = await screen.findByText(channelErrorSentence)
    const toggle = await openMaterial(user)
    const retry = within(message.parentElement!).getByRole('button', { name: 'Tentar de novo' })
    await user.click(retry)

    listReply.release()
    await waitFor(() =>
      expect(requestsTo('GET', API_ROUTES.linkedinCompetitors.detail(PROJECT_ID, COMPETITOR_NAME))).toHaveLength(1),
    )
    await act(letQueriesRender)

    expect(queryLoadingPage()).not.toBeInTheDocument()
    expect(screen.getByText(channelErrorSentence)).toBe(message)
    expect(retry).toHaveTextContent('Tentando de novo…')
    expect(screen.getByRole('button', { name: 'Material coletado' })).toBe(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')

    detailReply.release()

    expect(await screen.findByRole('navigation', { name: COMPETITOR_TABS_NAME })).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText(channelErrorSentence)).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Material coletado' })).toBe(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })

  it('does not report a failure while a competitor collected after the recovery loads', async () => {
    const listReplies = [failure, { body: { competitors: [] } }, { body: { competitors: [summary] } }]
    const detailReply = holdReply({ body: buildCompetitorData() })
    const { user, queryClient, requestsTo } = renderPage({
      [channelRoute]: notCollected,
      ...material,
      [linkedinListRoute]: () => listReplies.shift()!,
      [linkedinDetailRoute]: detailReply.handler,
    })
    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }))
    await screen.findByText(EMPTY_SENTENCE)
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))

    await regainWindowFocus()
    await waitFor(() =>
      expect(requestsTo('GET', API_ROUTES.linkedinCompetitors.detail(PROJECT_ID, COMPETITOR_NAME))).toHaveLength(1),
    )
    await act(letQueriesRender)

    expect(screen.queryByText(channelErrorSentence)).not.toBeInTheDocument()
    expect(queryLoadingPage()).toBeInTheDocument()

    detailReply.release()

    expect(await screen.findByRole('navigation', { name: COMPETITOR_TABS_NAME })).toBeInTheDocument()
  })

  it.each(failedLists)('offers to try again once more when the new attempt for the $list also fails', async ({ route }) => {
    const secondReply = holdSecondReply(failure)
    const { user } = renderPage({ [channelRoute]: notCollected, ...savedCollection, ...material, [route]: secondReply.handler })
    const message = await screen.findByText(channelErrorSentence)
    const retry = screen.getByRole('button', { name: 'Tentar de novo' })

    await user.click(retry)
    await act(letQueriesRender)

    expect(retry).toHaveTextContent('Tentando de novo…')

    secondReply.release()

    await waitFor(() => expect(retry).toHaveTextContent('Tentar de novo'))
    expect(screen.getByText(channelErrorSentence)).toBe(message)
  })

  it('shows the trying signal when the approved competitors, already loaded once, fail and are asked again', async () => {
    const thirdReply = holdThirdReply({ body: competitorsList }, failure)
    const { user, queryClient } = renderPage({
      [channelRoute]: notCollected,
      ...noCollection,
      ...material,
      [competitorsRoute]: thirdReply.handler,
    })
    await screen.findByText(EMPTY_SENTENCE)
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
    await regainWindowFocus()
    const retry = await screen.findByRole('button', { name: 'Tentar de novo' })
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))

    await user.click(retry)
    await act(letQueriesRender)

    expect(retry).toHaveTextContent('Tentando de novo…')

    thirdReply.release()

    await waitFor(() => expect(retry).toHaveTextContent('Tentar de novo'))
  })
})

describe('collected material on the LinkedIn page', () => {
  const countsPath = API_ROUTES.researchMaterials.counts(PROJECT_ID, 'linkedin')
  const withMaterial: MockRoutes = { [`GET ${countsPath}`]: { body: { counts: [{ kind: 'page', count: 2 }] } } }
  const findMaterial = () => screen.findByRole('region', { name: 'Material coletado' })
  const queryMaterial = () => screen.queryByRole('region', { name: 'Material coletado' })

  it('closes the advanced research tab with the collected material, after the competitors', async () => {
    renderPage({ [channelRoute]: notCollected, ...savedCollection, ...withMaterial })

    const competitors = await screen.findByRole('navigation', { name: COMPETITOR_TABS_NAME })

    expectInDocumentOrder(competitors, await findMaterial())
  })

  it('comes after the warning that the posts were not saved', async () => {
    renderPage({
      [channelRoute]: { body: analysis },
      [linkedinAnalysisRoute]: { body: buildAnalysis() },
      ...noCollection,
      ...withMaterial,
    })

    expectInDocumentOrder(await screen.findByText(POSTS_NOT_SAVED_SENTENCE), await findMaterial())
  })

  it.each([
    { state: 'loading', routes: { [competitorsRoute]: () => new Promise<never>(() => {}) }, tab: '' },
    { state: 'initial research', routes: savedCollection, tab: 'pesquisa-inicial' },
  ])('stays out of the page while showing the $state', async ({ routes, tab }) => {
    const view = renderPage({ [channelRoute]: { body: analysis }, ...routes, ...withMaterial }, tab)

    await letQueriesRender()
    await letQueriesRender()

    expect(queryMaterial()).not.toBeInTheDocument()
    expect(view.requestsTo('GET', countsPath)).toHaveLength(0)
  })

  it('shows the collected material after the empty sentence when there is no collection and no analysis', async () => {
    renderPage({ [channelRoute]: notCollected, ...noCollection, ...withMaterial })

    expectInDocumentOrder(await screen.findByText(EMPTY_SENTENCE), await findMaterial())
  })

  it('shows neither section nor warning for a project without material', async () => {
    const view = renderPage({ [channelRoute]: notCollected, ...savedCollection })

    await screen.findByRole('navigation', { name: COMPETITOR_TABS_NAME })
    await waitFor(() => expect(view.requestsTo('GET', countsPath)).toHaveLength(1))
    await letQueriesRender()

    expect(queryMaterial()).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
