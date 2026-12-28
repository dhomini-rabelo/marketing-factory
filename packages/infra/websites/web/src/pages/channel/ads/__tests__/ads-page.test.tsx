import { act, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FindingKind } from '@/api/models/channel-analysis'
import { CompetitorApproval } from '@/api/models/competitor'
import { holdSecondReply, holdThirdReply, letQueriesRender, regainWindowFocus } from '@/__tests__/utils/hold-second-reply'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import {
  analysisNotFound,
  ANALYSIS_ROUTE,
  APPROVED_COMPETITORS,
  buildAdsRoutes,
  buildAnalysis,
  buildCollection,
  buildLinkedAnalysis,
  COMPETITORS_ROUTE,
  DOCUMENTS_ROUTE,
  FACT_FINDING,
  PROJECT_ID,
  PROJECT_NAME,
  readPromptExample,
  serverError,
} from '@/pages/channel/ads/__tests__/utils/ads-fixture'
import { ChannelPage } from '@/pages/channel/page'

const COLLECTION_STEP = '1 · Coletar'
const ANALYSIS_STEP = '2 · Analisar'
const COPY_COLLECTION = 'Copiar prompt da coleta'
const COPY_ANALYSIS = 'Copiar prompt da análise'
const COLLECTION_SECTION = 'Coleta de anúncios'
const EMPTY_TEXT = 'Nenhuma pesquisa de Anúncios gravada ainda.'
const BLOCKED_WITHOUT_ANALYSIS = 'Registre a coleta no passo 1 para liberar a análise.'
const UNRECORDED_ANALYSIS =
  'A análise desta página não tem coleta registrada. Registre a coleta no passo 1 para refazê-la.'
const UNLINKED_ANALYSIS = 'Não há registro de que a análise desta página usou a coleta do passo 1.'
const OUTDATED_REASON = 'Há uma coleta mais nova que a análise. Rode o passo 2 de novo.'

function renderAdsPage(routes: MockRoutes) {
  const api = mockApi(routes)
  const view = renderWithProviders(<ChannelPage />, {
    initialEntry: `/projects/${PROJECT_ID}/channels/ads`,
    routePath: '/projects/:projectId/channels/:channel',
  })

  return { ...view, ...api }
}

function findPanel() {
  return screen.findByRole('region', { name: 'Status da pesquisa e próximo passo' })
}

function queryPanel() {
  return screen.queryByRole('region', { name: 'Status da pesquisa e próximo passo' })
}

async function findSteps() {
  const collectionStep = await screen.findByRole('group', { name: COLLECTION_STEP })
  const analysisStep = screen.getByRole('group', { name: ANALYSIS_STEP })

  return { collectionStep, analysisStep }
}

function isBefore(first: Node, second: Node) {
  return Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING)
}

describe('Ads page', () => {
  it('should not call the steps done for a saved analysis without a saved collection', async () => {
    renderAdsPage(buildAdsRoutes())
    const { collectionStep, analysisStep } = await findSteps()

    expect(collectionStep).toHaveAttribute('data-estado', 'not-done')
    expect(within(collectionStep).getByText('Próximo passo')).toBeInTheDocument()
    expect(analysisStep).toHaveAttribute('data-estado', 'blocked')
    expect(within(analysisStep).queryByRole('button')).not.toBeInTheDocument()
    expect(within(analysisStep).getByText(UNRECORDED_ANALYSIS)).toBeVisible()
    expect(screen.getByRole('heading', { level: 1, name: 'Anúncios' })).toBeInTheDocument()
    expect(screen.getByText('Redes sociais / Anúncios')).toBeInTheDocument()
    expect(screen.getByText('Análise gravada em 15 mar')).toBeInTheDocument()
    expect(screen.getByText('1 de 2 concorrentes com achado')).toBeInTheDocument()
    expect(screen.getByText('1 achado · 1 fato, 0 hipóteses')).toBeInTheDocument()
    expect(screen.queryByText(/Coletado/)).not.toBeInTheDocument()
    expect(screen.getByRole('note')).toHaveTextContent('Parcial sem login')
    expect(screen.getByLabelText('Nota 9 de 10')).toBeInTheDocument()
    expect(screen.getByText(FACT_FINDING.statement)).toBeInTheDocument()
    expect(isBefore(await findPanel(), screen.getByLabelText('Nota 9 de 10'))).toBe(true)
  })

  it('should show the cards and then the empty message when nothing is saved', async () => {
    renderAdsPage(buildAdsRoutes({ analysis: null }))
    const { collectionStep, analysisStep } = await findSteps()

    const warning = within(collectionStep).getByText(/podem recusar a leitura automática/)
    const button = within(collectionStep).getByRole('button', { name: COPY_COLLECTION })
    expect(isBefore(warning, button)).toBe(true)
    expect(within(collectionStep).getByLabelText('Prompt da coleta')).toHaveTextContent(PROJECT_NAME)
    expect(within(analysisStep).getByText(BLOCKED_WITHOUT_ANALYSIS)).toBeVisible()
    expect(isBefore(await findPanel(), screen.getByText(EMPTY_TEXT))).toBe(true)
    expect(screen.queryByRole('region', { name: COLLECTION_SECTION })).not.toBeInTheDocument()
  })

  it('should release the analysis prompt and open the collection at the end of the page', async () => {
    const collection = buildCollection({ description: 'Coleta parcial de Anúncios: 1 concorrente' })
    const { user } = renderAdsPage(buildAdsRoutes({ analysis: null, documents: [collection] }))
    const { collectionStep, analysisStep } = await findSteps()

    expect(collectionStep).toHaveAttribute('data-estado', 'partial')
    expect(within(collectionStep).getByText(collection.description)).toBeInTheDocument()
    expect(analysisStep).toHaveAttribute('data-estado', 'not-done')
    expect(within(analysisStep).getByText('Próximo passo')).toBeInTheDocument()
    expect(within(analysisStep).getByRole('button', { name: COPY_ANALYSIS })).toBeInTheDocument()
    const collectionPrompt = within(collectionStep).getByLabelText('Prompt da coleta')
    const analysisPrompt = within(analysisStep).getByLabelText('Prompt da análise')
    expect(collectionPrompt).toHaveTextContent('Você vai preparar e fazer a coleta de anúncios dos concorrentes')
    expect(analysisPrompt).toHaveTextContent('Você vai analisar a coleta de anúncios já gravada')

    const section = screen.getByRole('region', { name: COLLECTION_SECTION })
    expect(isBefore(screen.getByText(EMPTY_TEXT), section)).toBe(true)
    await user.click(within(section).getByRole('button', { name: /Anúncios coleta/ }))
    expect(await within(section).findByText(/Anúncio inventado/)).toBeInTheDocument()
  })

  it('should say, outside the closed prompt, that the analysis is not tied to the collection', async () => {
    renderAdsPage(buildAdsRoutes({ documents: [buildCollection()] }))
    const { collectionStep, analysisStep } = await findSteps()

    expect(collectionStep).toHaveAttribute('data-estado', 'done')
    expect(analysisStep).toHaveAttribute('data-estado', 'not-done')
    expect(analysisStep.querySelector('details')).not.toHaveAttribute('open')
    expect(within(analysisStep).getByText(UNLINKED_ANALYSIS)).toBeVisible()
  })

  it('should show both steps done when the analysis used the latest collection', async () => {
    renderAdsPage(buildAdsRoutes({ analysis: buildLinkedAnalysis(), documents: [buildCollection()] }))
    const { collectionStep, analysisStep } = await findSteps()

    expect(collectionStep).toHaveAttribute('data-estado', 'done')
    expect(analysisStep).toHaveAttribute('data-estado', 'done')
    expect(screen.queryByText('Próximo passo')).not.toBeInTheDocument()
    expect(screen.queryByText(UNLINKED_ANALYSIS)).not.toBeInTheDocument()
    expect(screen.queryByText(OUTDATED_REASON)).not.toBeInTheDocument()
  })

  it('should mark the analysis outdated when the collection is newer', async () => {
    const collection = buildCollection({ updatedAt: '2026-03-20T12:00:00.000Z' })
    renderAdsPage(buildAdsRoutes({ analysis: buildLinkedAnalysis(), documents: [collection] }))
    const { analysisStep } = await findSteps()

    expect(analysisStep).toHaveAttribute('data-estado', 'outdated')
    expect(within(analysisStep).getByText('Próximo passo')).toBeInTheDocument()
    expect(within(analysisStep).getByText(OUTDATED_REASON)).toBeInTheDocument()
  })

  it('should show on screen everything the example of the analysis prompt records', async () => {
    const example = readPromptExample()
    renderAdsPage(buildAdsRoutes({ analysis: example, documents: [buildCollection()] }))
    await findSteps()

    expect(screen.getByLabelText(`Nota ${example.score} de 10`)).toBeInTheDocument()
    for (const finding of example.findings) {
      const row = screen.getByText(finding.statement).closest('li') as HTMLElement
      if (finding.kind === FindingKind.FACT) {
        expect(within(row).getByRole('link')).toHaveAttribute('href', finding.url)
      } else {
        expect(within(row).getByText('Hipótese')).toBeInTheDocument()
      }
    }
  })

  it.each([
    ['is not approved', { ...APPROVED_COMPETITORS, approval: CompetitorApproval.PENDING }],
    ['is approved and empty', { ...APPROVED_COMPETITORS, competitors: [] }],
  ])('should lead to Concorrentes and offer no prompt while the list %s', async (_situation, list) => {
    renderAdsPage({ ...buildAdsRoutes(), [COMPETITORS_ROUTE]: { body: list } })

    expect(await screen.findByRole('link', { name: 'Ir para Concorrentes' })).toHaveAttribute(
      'href',
      '/projects/p1/competitors',
    )
    expect(screen.queryByRole('button', { name: /Copiar prompt/ })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Nota 9 de 10')).toBeInTheDocument()
  })

  it.each([
    ['competitors', COMPETITORS_ROUTE, APPROVED_COMPETITORS],
    ['documents', DOCUMENTS_ROUTE, { documents: [] }],
  ])('should keep the analysis on screen and check the %s again after a failure', async (_what, route, body) => {
    let isBroken = true
    const view = renderAdsPage({ ...buildAdsRoutes(), [route]: () => (isBroken ? serverError : { body }) })

    const retry = await screen.findByRole('button', { name: 'Conferir de novo' })
    expect(screen.getByLabelText('Nota 9 de 10')).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: COLLECTION_STEP })).not.toBeInTheDocument()

    isBroken = false
    await view.user.click(retry)

    expect(await screen.findByRole('group', { name: COLLECTION_STEP })).toBeInTheDocument()
  })

  it('should offer a new attempt and no cards when the analysis cannot be read', async () => {
    let isBroken = true
    const view = renderAdsPage({
      ...buildAdsRoutes(),
      [ANALYSIS_ROUTE]: () => (isBroken ? serverError : analysisNotFound),
    })

    const retry = await screen.findByRole('button', { name: 'Tentar de novo' })
    expect(queryPanel()).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Anúncios' })).toBeInTheDocument()

    isBroken = false
    await view.user.click(retry)

    expect(await findPanel()).toBeInTheDocument()
    expect(screen.getByText(EMPTY_TEXT)).toBeInTheDocument()
  })

  it('should keep the cards when the window regains focus and nothing is saved', async () => {
    const secondReply = holdSecondReply(analysisNotFound)
    const { queryClient } = renderAdsPage({ ...buildAdsRoutes(), [ANALYSIS_ROUTE]: secondReply.handler })
    const panel = await findPanel()
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))

    await regainWindowFocus()

    expect(queryClient.isFetching()).toBeGreaterThan(0)
    expect(queryPanel()).toBe(panel)

    secondReply.release()
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
    expect(queryPanel()).toBe(panel)
  })

  it('should show that it is trying again after an analysis not saved yet failed to be asked again', async () => {
    const thirdReply = holdThirdReply(analysisNotFound, serverError)
    const { user } = renderAdsPage({ ...buildAdsRoutes(), [ANALYSIS_ROUTE]: thirdReply.handler })
    await findPanel()
    await regainWindowFocus()
    const retry = await screen.findByRole('button', { name: 'Tentar de novo' })
    expect(queryPanel()).not.toBeInTheDocument()

    await user.click(retry)
    await act(letQueriesRender)

    expect(retry).toBeInTheDocument()
    expect(retry).toHaveTextContent('Tentando de novo…')

    thirdReply.release()

    await waitFor(() => expect(retry).toHaveTextContent('Tentar de novo'))
  })

  it('should show the loading message while the analysis is on its way', () => {
    renderAdsPage({ ...buildAdsRoutes(), [ANALYSIS_ROUTE]: () => new Promise<never>(() => undefined) })

    expect(screen.getByRole('status')).toHaveTextContent('Carregando canal...')
    expect(screen.getByRole('heading', { level: 1, name: 'Anúncios' })).toBeInTheDocument()
  })

  it('should hold the cards back while the documents are on their way', async () => {
    renderAdsPage({
      ...buildAdsRoutes({ analysis: buildAnalysis() }),
      [DOCUMENTS_ROUTE]: () => new Promise<never>(() => undefined),
    })

    expect(await screen.findByLabelText('Nota 9 de 10')).toBeInTheDocument()
    expect(queryPanel()).not.toBeInTheDocument()
  })
})
