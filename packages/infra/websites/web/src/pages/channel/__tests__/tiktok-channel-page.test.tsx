import { screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Channel, FindingAspect, FindingKind, type ChannelAnalysis } from '@/api/models/channel-analysis'
import { CompetitorApproval, CompetitorRole, type CompetitorsList } from '@/api/models/competitor'
import { TiktokRoundStatus, type TiktokRoundSummary } from '@/api/models/tiktok'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { API_URL } from '@/core/config'
import { ChannelPage } from '@/pages/channel/page'
import { makeTiktokRoundDetails } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { RoundSwitch } from '@/pages/channel/tiktok/components/round/round-switch'
import { buildAnalysisPrompt } from '@/pages/channel/tiktok/utils/build-analysis-prompt'
import {
  buildBlockScript,
  buildBlockSheets,
  buildResearchScript,
  PAGES_RESEARCH_SCRIPT,
} from '@/pages/channel/tiktok/utils/build-research-script'

const PROJECT_ID = 'p1'
const EMPTY_TEXT = 'Nenhuma pesquisa avançada do TikTok gravada ainda.'
const SCRIPT_STEP = '1 · Salvar as páginas'
const ANALYSIS_STEP = '2 · Analisar'
const OPEN_SCRIPT = 'Ver o roteiro'
const COMPLETE_NOTICE = 'para uma nova rodada, refaça as consultas e copie o prompt'
const PARTIAL_NOTICE = 'rodada parcial: faltam 21 consultas; anote-as e copie o prompt para completar'
const LOADING_ROUND = 'Carregando rodada…'
const SCRIPT_TOGGLE = 'Roteiro das 33 consultas'
const CHAPTERS = [
  'Resumo',
  'Mercado',
  'Clientes',
  'Concorrentes',
  'Canal',
  'Conteúdo',
  'Criadores',
  'Oportunidades',
]
const NOT_COLLECTED = 'Este canal ainda não foi coletado.'
const COPY_SCRIPT = 'Copiar o roteiro inteiro (33 consultas)'
const NEW_SCRIPT_TOGGLE = 'Roteiro dos 51 itens'
const NEW_ROUND_TOGGLE = 'Roteiro da rodada nova (51 itens)'
const NEW_COPY_SCRIPT = 'Copiar o roteiro inteiro (51 itens)'
const NEW_ROUND_COPY_PROMPT = 'Copiar o prompt da rodada nova'
const NEW_SCRIPT = buildResearchScript(PAGES_RESEARCH_SCRIPT)
const PROMPT = buildAnalysisPrompt({ projectId: 'p1', apiUrl: API_URL })
const NEW_PROMPT = buildAnalysisPrompt({ projectId: 'p1', apiUrl: API_URL, scriptVersion: 2 })
const [FIRST_BLOCK] = PAGES_RESEARCH_SCRIPT.blocks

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
  collectedAt: '2026-03-10',
  createdAt: '2026-03-10',
  savedAt: '2026-03-10',
  status: TiktokRoundStatus.PARTIAL,
  done: 12,
  total: 33,
}

const olderRound: TiktokRoundSummary = {
  ...round,
  id: 'r1',
  collectedAt: '2026-02-01',
  status: TiktokRoundStatus.COMPLETE,
  done: 30,
}

const roundRoute = (roundId: string) => `GET ${API_ROUTES.tiktok.round(PROJECT_ID, roundId)}`
const roundReply = (summary: TiktokRoundSummary, missing: number) => ({
  body: makeTiktokRoundDetails({
    round: { ...summary, missingQueries: Array.from({ length: missing }, (_, index) => 33 - index) },
  }),
})
const newRound: TiktokRoundSummary = { ...round, total: 51 }
const newRoundRoutes = (): MockRoutes => ({
  [roundsRoute]: { body: { rounds: [newRound, olderRound] } },
  [roundRoute('r2')]: {
    body: makeTiktokRoundDetails({ data: { scriptVersion: 2 }, round: { ...newRound } }),
  },
  [roundRoute('r1')]: roundReply(olderRound, 0),
})
const roundNotFound = { status: 404, body: { error: { code: 'TIKTOK_ROUND_NOT_FOUND', message: 'Sem rodada' } } }

function renderPage(routes: MockRoutes = {}, search = '') {
  const api = mockApi({
    [channelRoute]: { body: analysis },
    [competitorsRoute]: { body: competitorsList },
    [roundsRoute]: { body: { rounds: [] } },
    ...routes,
  })
  const view = renderWithProviders(<ChannelPage />, {
    initialEntry: `/projects/${PROJECT_ID}/channels/tiktok${search}`,
    routePath: '/projects/:projectId/channels/:channel',
  })
  const writeText = vi.spyOn(navigator.clipboard, 'writeText')
  return { ...view, ...api, writeText }
}

function findScript() {
  return screen.findByRole('button', { name: `▸ ${NEW_SCRIPT_TOGGLE}` })
}

async function openScript(user: ReturnType<typeof renderPage>['user']) {
  await user.click(await findScript())
}

function getButton(text: string | RegExp) {
  return screen.getByText(text, { selector: 'button' })
}

function getItemNumbers() {
  return screen
    .getAllByLabelText(/^Modelo do item/, { selector: 'button' })
    .map((button) => Number(button.getAttribute('aria-label')?.match(/item (\d+)/)?.[1]))
}

function getStatusBar() {
  return screen.getByRole('navigation', { name: 'Partes da pesquisa' }).parentElement as HTMLElement
}

function getQueryNumbers() {
  return screen
    .getAllByRole('button', { name: /^Modelo da consulta/ })
    .map((button) => Number(button.getAttribute('aria-label')?.match(/consulta (\d+)/)?.[1]))
}

function getStep(title: string) {
  return screen.getByRole('group', { name: title })
}

function queryStep(title: string) {
  return screen.queryByRole('group', { name: title })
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

  it('shows the header, the empty sentence and the initial research, without the bar', async () => {
    renderPage()

    const research = await screen.findByRole('region', { name: 'Pesquisa inicial' })

    expect(screen.getByRole('heading', { level: 1, name: 'TikTok' })).toBeInTheDocument()
    expect(screen.getAllByText(/^Coletado /)).toHaveLength(1)
    expect(within(research).getByText(/^Coletado /)).toBeInTheDocument()
    expect(within(research).getByLabelText('Nota 7 de 10')).toBeInTheDocument()
    expect(within(research).getByText(analysis.rationale)).toBeInTheDocument()
    expect(within(research).getByText('Abre os vídeos com a tela do produto.')).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Partes da pesquisa' })).not.toBeInTheDocument()
    expect(screen.getByText(EMPTY_TEXT)).toBeInTheDocument()
  })

  it('keeps the script closed until asked to a project without initial research', async () => {
    const { user } = renderPage({ [channelRoute]: notCollected })

    const toggle = await findScript()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: NEW_COPY_SCRIPT })).not.toBeInTheDocument()
    await user.click(toggle)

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
    expect(getItemNumbers()).toHaveLength(51)
    expect(within(getStep(ANALYSIS_STEP)).getByRole('button', { name: 'Copiar prompt' })).toBeInTheDocument()
  })

  it('shows the channel failure in the initial research and tries again', async () => {
    let isFailing = true
    const { user } = renderPage({ [channelRoute]: () => (isFailing ? serverError : { body: analysis }) })

    const alert = await screen.findByRole('alert')

    expect(alert).toHaveTextContent('Não foi possível carregar o canal.')
    expect(screen.getByRole('heading', { level: 1, name: 'TikTok' })).toBeInTheDocument()
    expect(screen.queryByText(/^Coletado /)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: `▸ ${NEW_SCRIPT_TOGGLE}` })).toBeInTheDocument()

    isFailing = false
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByLabelText('Nota 7 de 10')).toBeInTheDocument()
    expect(screen.getAllByText(/^Coletado /)).toHaveLength(1)
  })

  it('settles when the competitors fail instead of reloading forever', async () => {
    const { requestsTo } = renderPage({ [competitorsRoute]: serverError })

    expect(await screen.findByLabelText('Nota 7 de 10')).toBeInTheDocument()
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(screen.getByRole('button', { name: `▸ ${NEW_SCRIPT_TOGGLE}` })).toBeInTheDocument()
    expect(requestsTo('GET', API_ROUTES.competitors.list(PROJECT_ID)).length).toBeLessThan(4)
  })

  it('opens with the two steps above the closed script while there is no round', async () => {
    renderPage()

    const script = await findScript()
    const scriptStep = within(getStep(SCRIPT_STEP))
    const analysisStep = within(getStep(ANALYSIS_STEP))

    expect(getStep(SCRIPT_STEP)).toHaveAttribute('data-estado', 'not-done')
    expect(getStep(ANALYSIS_STEP)).toHaveAttribute('data-estado', 'not-done')
    expect(scriptStep.getByText('Próximo passo')).toBeInTheDocument()
    expect(analysisStep.queryByText('Próximo passo')).not.toBeInTheDocument()
    expect(scriptStep.getByText('Salve as páginas e faça as consultas do roteiro.')).toBeInTheDocument()
    expect(scriptStep.getByRole('button', { name: OPEN_SCRIPT })).toBeInTheDocument()
    expect(scriptStep.queryByRole('button', { name: /Copiar/ })).not.toBeInTheDocument()
    expect(analysisStep.getByText('Cole no Claude, com a pasta das páginas e as anotações.')).toBeInTheDocument()
    expect(analysisStep.getByLabelText('Prompt da análise').textContent).toBe(NEW_PROMPT)
    const empty = screen.getByText(EMPTY_TEXT)
    expect(getStep(ANALYSIS_STEP).compareDocumentPosition(empty) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(empty.compareDocumentPosition(script) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('opens the script and scrolls to it from the first step', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    const { user } = renderPage()
    await findScript()

    await user.click(screen.getByRole('button', { name: OPEN_SCRIPT }))

    expect(screen.getByRole('button', { name: `▾ ${NEW_SCRIPT_TOGGLE}` })).toHaveAttribute('aria-expanded', 'true')
    expect(scrollIntoView.mock.contexts).toEqual([screen.getByRole('region', { name: 'Roteiro' })])
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })

  it('opens the prompt by itself when the clipboard refuses', async () => {
    const { user, writeText } = renderPage()
    await findScript()
    const step = within(getStep(ANALYSIS_STEP))

    writeText.mockRejectedValue(new Error('denied'))
    await user.click(step.getByRole('button', { name: 'Copiar prompt' }))

    expect(await step.findByRole('alert')).toHaveTextContent('Não foi possível copiar')
    expect(step.getByText('Ver prompt').closest('details')).toHaveAttribute('open')
  })

  it.each([
    ['the script', NEW_COPY_SCRIPT, NEW_SCRIPT],
    ['a block', `Copiar o bloco ${FIRST_BLOCK.title}`, buildBlockScript(FIRST_BLOCK, PAGES_RESEARCH_SCRIPT)],
    ['the prompt', 'Copiar prompt', NEW_PROMPT],
  ])('copies %s and confirms it', async (_, label, text) => {
    const { user, writeText } = renderPage()
    await openScript(user)

    const button = screen.getByRole('button', { name: label })
    await user.click(button)

    expect(writeText).toHaveBeenCalledWith(text)
    expect(button).toHaveTextContent('Copiado')
  })

  it('numbers the items from 1 to 51 and shows the sheet of an open line', async () => {
    const { user } = renderPage()
    await openScript(user)

    expect(getItemNumbers()).toEqual(Array.from({ length: 51 }, (_, index) => index + 1))

    const [query] = FIRST_BLOCK.queries
    await user.click(screen.getByRole('button', { name: `Modelo do item 1 de ${FIRST_BLOCK.title}` }))

    const table = within(
      screen.getByRole('button', { name: `Modelo do item 1 de ${FIRST_BLOCK.title}` }).closest('table')!,
    )
    const detail = table.getByText('Modelo para preencher com as suas palavras').closest('td')!
    expect(detail).toHaveTextContent(`O que abrir: ${query!.where}.`)
    expect(detail).toHaveTextContent(`O que salvar: ${query!.note}.`)
    expect(table.getByRole('columnheader', { name: 'O que salvar' })).toBeInTheDocument()
    expect(detail.querySelector('pre')?.textContent).toBe(buildBlockSheets(FIRST_BLOCK, PAGES_RESEARCH_SCRIPT))
  })

  it('tells what the 51 items are and what comes out of them', async () => {
    const { user } = renderPage()
    await openScript(user)
    const research = within(screen.getByRole('region', { name: 'Roteiro' }))

    expect(research.getByText('51 itens').closest('p')).toHaveTextContent(
      '51 itens em 8 blocos: 44 páginas do TikTok que você salva e 7 consultas.',
    )
    expect(
      research.getByText('Os itens 1 a 24 já mostram o que os concorrentes postam e quem fala deles.'),
    ).toBeInTheDocument()
    expect(research.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'O que cada concorrente posta no TikTok e com que frequência',
      'Quem fala de cada marca, e com que frequência',
      'O que a categoria mostra: buscas, vídeos por dentro, temas e anúncios',
      'Até 3 testes para fazer na sua conta e até 3 criadores para procurar, com motivo e evidência',
      'O que a web conta sobre os concorrentes, os clientes e o mercado',
    ])
  })

  it('shows only the failure and the retry when the rounds cannot be read', async () => {
    let isFailing = true
    const { user } = renderPage({
      [roundsRoute]: () => (isFailing ? serverError : { body: { rounds: [] } }),
    })

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar a pesquisa do TikTok.')
    expect(screen.getByRole('heading', { level: 1, name: 'TikTok' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Partes da pesquisa' })).not.toBeInTheDocument()
    expect(queryStep(ANALYSIS_STEP)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Copiar prompt' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: `▸ ${NEW_SCRIPT_TOGGLE}` })).not.toBeInTheDocument()

    isFailing = false
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByRole('group', { name: ANALYSIS_STEP })).toBeInTheDocument()
    expect(screen.getByText(EMPTY_TEXT)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

function renderRoundPage(routes: MockRoutes = {}, search = '') {
  return renderPage(
    {
      [roundsRoute]: { body: { rounds: [round, olderRound] } },
      [roundRoute('r2')]: roundReply(round, 21),
      [roundRoute('r1')]: roundReply(olderRound, 0),
      ...routes,
    },
    search,
  )
}

function findChapter(name: string) {
  return screen.findByLabelText(name, { selector: 'section' })
}

function getStrip() {
  return within(getStep(ANALYSIS_STEP))
}

function getNavigationLabels() {
  const navigation = screen.getByRole('navigation', { name: 'Partes da pesquisa' })
  return within(navigation).getAllByRole('button').map((button) => button.textContent)
}

describe('TiktokChannelPage with a saved round', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('opens the latest round with the eight chapters, the switch and the small strip', async () => {
    renderRoundPage()

    const channel = await findChapter('Canal')

    expect(getNavigationLabels()).toEqual(CHAPTERS)
    const sections = screen.getAllByRole('region').map((section) => section.getAttribute('aria-label') ?? '')
    expect(sections.filter((name) => CHAPTERS.includes(name))).toEqual(CHAPTERS)
    expect(screen.getByRole('combobox', { name: 'Rodada' })).toHaveDisplayValue('Rodada 10 mar')
    expect(within(getStatusBar()).getByRole('button', { name: '12 de 33 consultas' })).toBeInTheDocument()
    expect(await getStrip().findByText(PARTIAL_NOTICE)).toBeInTheDocument()
    expect(getStrip().getByRole('button', { name: 'Copiar prompt' })).toBeInTheDocument()
    expect(screen.queryByText(EMPTY_TEXT)).not.toBeInTheDocument()
    expect(getStep(SCRIPT_STEP)).toHaveAttribute('data-estado', 'partial')
    expect(within(getStep(SCRIPT_STEP)).getByText('Próximo passo')).toBeInTheDocument()
    expect(await within(channel).findByText(analysis.rationale)).toBeInTheDocument()
    expect(within(channel).getByText(/^Coletado /)).toBeInTheDocument()
  })

  it('keeps the initial research part of a project without it', async () => {
    renderRoundPage({ [channelRoute]: notCollected })

    const channel = await findChapter('Canal')

    expect(await within(channel).findByText(NOT_COLLECTED)).toBeInTheDocument()
  })

  it('switches the round and says what the complete one asks for', async () => {
    const { user, requestsTo } = renderRoundPage()
    await findChapter('Resumo')

    await user.selectOptions(screen.getByRole('combobox', { name: 'Rodada' }), 'r1')

    expect(await getStrip().findByText(COMPLETE_NOTICE)).toBeInTheDocument()
    expect(getStep(SCRIPT_STEP)).toHaveAttribute('data-estado', 'done')
    expect(screen.queryByText('Próximo passo')).not.toBeInTheDocument()
    expect(within(getStatusBar()).getByRole('button', { name: '30 de 33 consultas' })).toBeInTheDocument()
    expect(await findChapter('Resumo')).toBeInTheDocument()
    expect(requestsTo('GET', API_ROUTES.tiktok.round(PROJECT_ID, 'r1'))).toHaveLength(1)
  })

  it('opens the round named in the address', async () => {
    const { requestsTo } = renderRoundPage({}, '?round=r1')

    await findChapter('Resumo')

    expect(screen.getByRole('combobox', { name: 'Rodada' })).toHaveDisplayValue('Rodada 01 fev')
    expect(requestsTo('GET', API_ROUTES.tiktok.round(PROJECT_ID, 'r2'))).toHaveLength(0)
  })

  it('keeps the bar and the two steps without buttons while the round is loading', async () => {
    renderRoundPage({ [roundRoute('r2')]: neverReplies })

    expect(await screen.findByText(LOADING_ROUND)).toBeInTheDocument()
    expect(getNavigationLabels()).toEqual(CHAPTERS)
    expect(getStep(SCRIPT_STEP)).toHaveAttribute('data-estado', 'loading')
    expect(getStep(ANALYSIS_STEP)).toHaveAttribute('data-estado', 'loading')
    expect(within(getStep(ANALYSIS_STEP)).getByText('O prompt aparece quando a rodada abrir.')).toBeInTheDocument()
    expect(within(getStep(SCRIPT_STEP)).queryByRole('button')).not.toBeInTheDocument()
    expect(within(getStep(ANALYSIS_STEP)).queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Roteiro d/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Resumo' })).not.toBeInTheDocument()
  })

  it('tells that the round does not exist and opens the latest one', async () => {
    const { user } = renderRoundPage({ [roundRoute('gone')]: roundNotFound }, '?round=gone')

    expect(await screen.findByRole('alert')).toHaveTextContent('Esta rodada não existe.')
    expect(within(getStep(SCRIPT_STEP)).queryByRole('button')).not.toBeInTheDocument()
    expect(within(getStep(ANALYSIS_STEP)).queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Roteiro d/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Abrir a mais recente' }))

    expect(await findChapter('Resumo')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Rodada' })).toHaveDisplayValue('Rodada 10 mar')
  })

  it('tells that the round could not be loaded and tries again without leaving the page', async () => {
    let isFailing = true
    const { user } = renderRoundPage({
      [roundRoute('r2')]: () => (isFailing ? serverError : roundReply(round, 21)),
    })

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar esta rodada.')
    expect(getNavigationLabels()).toEqual(CHAPTERS)
    expect(within(getStep(ANALYSIS_STEP)).queryByRole('button')).not.toBeInTheDocument()

    isFailing = false
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(await findChapter('Resumo')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('keeps the script of the 33 queries closed until asked', async () => {
    const { user, writeText } = renderRoundPage()
    await findChapter('Resumo')
    const toggle = screen.getByRole('button', { name: `▸ ${SCRIPT_TOGGLE}` })

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: COPY_SCRIPT })).not.toBeInTheDocument()

    await user.click(toggle)
    await user.click(screen.getByRole('button', { name: COPY_SCRIPT }))

    expect(getQueryNumbers()).toHaveLength(33)
    expect(writeText).toHaveBeenCalledWith(buildResearchScript())
    expect(screen.getByRole('button', { name: `▾ ${SCRIPT_TOGGLE}` })).toHaveAttribute('aria-expanded', 'true')
  })

  it('gives the script of 51 items and its prompt to a round with saved pages', async () => {
    const { user, writeText } = renderRoundPage(newRoundRoutes())
    await findChapter('Resumo')

    await user.click(getButton('Copiar prompt'))
    expect(writeText).toHaveBeenLastCalledWith(NEW_PROMPT)

    await user.click(getButton(`▸ ${NEW_SCRIPT_TOGGLE}`))
    await user.click(getButton(NEW_COPY_SCRIPT))

    expect(writeText).toHaveBeenLastCalledWith(NEW_SCRIPT)
    expect(getItemNumbers()).toHaveLength(51)
    expect(screen.queryByRole('button', { name: new RegExp('rodada nova') })).not.toBeInTheDocument()
    expect(document.body).not.toHaveTextContent('33 consultas')
  })

  it('lets a project with an old round start the new one, without touching its prompt', async () => {
    const { user, writeText } = renderRoundPage()
    await findChapter('Resumo')

    expect(screen.queryByRole('button', { name: NEW_ROUND_COPY_PROMPT })).not.toBeInTheDocument()

    await user.click(getButton(`▸ ${NEW_ROUND_TOGGLE}`))
    await user.click(getButton(NEW_COPY_SCRIPT))
    expect(writeText).toHaveBeenLastCalledWith(NEW_SCRIPT)

    await user.click(getButton(NEW_ROUND_COPY_PROMPT))
    expect(writeText).toHaveBeenLastCalledWith(NEW_PROMPT)

    await user.click(getStrip().getByText('Copiar prompt', { selector: 'button' }))
    expect(writeText).toHaveBeenLastCalledWith(PROMPT)
  })

  it('changes the script and the prompt with the round', async () => {
    const { user, writeText } = renderRoundPage(newRoundRoutes())
    await findChapter('Resumo')
    await user.click(getButton(`▸ ${NEW_SCRIPT_TOGGLE}`))

    await user.selectOptions(screen.getByLabelText('Rodada', { selector: 'select' }), 'r1')

    expect(await screen.findByText(new RegExp(SCRIPT_TOGGLE), { selector: 'button' })).toHaveAttribute('aria-expanded', 'true')
    await user.click(getButton(COPY_SCRIPT))
    expect(writeText).toHaveBeenLastCalledWith(buildResearchScript())

    await user.click(getStrip().getByText('Copiar prompt', { selector: 'button' }))
    expect(writeText).toHaveBeenLastCalledWith(PROMPT)
    expect(screen.queryByText(new RegExp(NEW_SCRIPT_TOGGLE), { selector: 'button' })).not.toBeInTheDocument()
  })
})

describe('RoundSwitch', () => {
  it('scrolls to what was read from the count of queries', async () => {
    const scrollIntoView = vi.fn()
    const { user } = renderWithProviders(
      <>
        <div id="coleta" />
        <RoundSwitch rounds={[round]} />
      </>,
    )
    const coverage = document.getElementById('coleta') as HTMLElement
    coverage.scrollIntoView = scrollIntoView

    await user.click(screen.getByRole('button', { name: '12 de 33 consultas' }))

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled())
  })
})
