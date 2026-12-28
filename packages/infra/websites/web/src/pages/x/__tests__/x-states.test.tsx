import { screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { afterEach, describe, expect, it, type Mock, vi } from 'vitest'
import { CompetitorApproval } from '@/api/models/competitor'
import {
  type XRound,
  XMissingReason,
  XRoundStatus,
  XStage,
  XStageStatus,
  XTool,
} from '@/api/models/x'
import { API_ROUTES } from '@/api/routes'
import { letQueriesRender } from '@/__tests__/utils/hold-second-reply'
import {
  buildIndicators,
  buildRoundRoutes,
  channelRoute,
  PROJECT_ID,
  renderXRounds,
  renderXRoutes,
  roundsRoute,
} from '@/pages/x/__tests__/x-render-page'
import {
  buildCompetitor,
  buildRound,
  buildStages,
  COMPETITOR_NAMES,
  listMissing,
} from '@/pages/x/__tests__/x-util-fixtures'

const PILOT = COMPETITOR_NAMES[0]
const OTHERS = COMPETITOR_NAMES.slice(1)
const CARD = '1 · Coletar e analisar'
const EMPTY_SENTENCE = 'Nenhuma pesquisa avançada do X gravada ainda.'
const LOGIN_WORDS = /suspenda a conta|login|entre no X/i
const PILOT_TIME = `Primeiro o piloto: só ${PILOT}, 2 dias. Depois, até 13 dias, com até 300 posts por dia.`
const WAITS_FOR_PILOT = 'Ainda não coletado: entra depois que você conferir o piloto'

function buildPilotRound(overrides: Partial<XRound> = {}): XRound {
  return buildRound({
    competitors: [buildCompetitor()],
    savedCompetitorsCount: 1,
    missing: {
      competitors: listMissing(OTHERS),
      creators: XMissingReason.NOT_SAVED,
      category: XMissingReason.NOT_SAVED,
      synthesis: XMissingReason.NOT_SAVED,
    },
    ...overrides,
  })
}

function buildCompleteRound(overrides: Partial<XRound> = {}): XRound {
  return buildRound({
    status: XRoundStatus.COMPLETE,
    competitors: COMPETITOR_NAMES.map((name) => buildCompetitor({ name })),
    savedCompetitorsCount: COMPETITOR_NAMES.length,
    missing: { competitors: [], creators: null, category: null, synthesis: null },
    ...overrides,
  })
}

const olderComplete = buildCompleteRound({
  id: 'round-0',
  startedAt: '2026-06-02T12:00:00.000Z',
  createdAt: '2026-06-02T12:00:00.000Z',
})

const RATIONALE = 'Três concorrentes postam toda semana.'
const HYPOTHESIS_STATEMENT = 'Achado inventado sobre os assuntos do X'
const HYPOTHESIS_URL = 'https://example.com/achado-inventado'

const initialResearch = {
  channel: 'x',
  partial: true,
  score: 6,
  rationale: RATIONALE,
  bestContent: { type: 'Vídeo curto', evidence: 'Mais respostas.', basis: 'fact' },
  findings: [
    { competitor: PILOT, aspect: 'topic', kind: 'hypothesis', statement: HYPOTHESIS_STATEMENT, url: HYPOTHESIS_URL },
  ],
  collectedAt: '2026-03-15T12:00:00.000Z',
}

function getSection(name: 'avisos' | 'situacao' | 'faixa'): HTMLElement {
  const section = document.querySelector<HTMLElement>(`[data-secao="${name}"]`)

  if (!section) {
    throw new Error(`Section ${name} is not on screen`)
  }

  return section
}

async function findHeader() {
  await screen.findByRole('combobox', { name: 'Rodada' })
  return within(getSection('situacao'))
}

async function findEnabledButton(name: string) {
  return waitFor(() => {
    const button = screen.getByRole('button', { name })
    expect(button).toBeEnabled()
    return button
  })
}

async function copyWith(user: UserEvent, writeText: Mock, name: string) {
  await user.click(await findEnabledButton(name))
  return writeText.mock.lastCall?.[0] as string
}

async function findCard() {
  return screen.findByRole('group', { name: CARD })
}

async function findCardQueries() {
  return within(await findCard())
}

function queryCard() {
  return screen.queryByRole('group', { name: CARD })
}

function getDetails(card: HTMLElement) {
  return card.querySelector('details') as HTMLDetailsElement
}

const noRounds = {
  [roundsRoute]: { body: { rounds: [] } },
  [channelRoute]: { status: 404, body: {} },
}

function getCompany(name: string) {
  const picker = within(screen.getByRole('group', { name: 'Empresa' }))
  return picker.getByRole('button', { name: new RegExp(`^${name}`) })
}

function getChapter(name: string) {
  return within(screen.getByRole('region', { name }))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

const CHAPTER_LABELS = [
  'Resumo',
  'O que falam',
  'Pessoas',
  'O que publicam',
  'Categoria',
  'Momentos',
  'Criadores',
  'Espaço vazio',
  'Empresas',
]

describe('XPage without a round', () => {
  it('shows a skeleton while the rounds are loading', () => {
    renderXRoutes({ [roundsRoute]: () => new Promise<never>(() => undefined) })

    expect(screen.getByRole('status', { name: 'Carregando a pesquisa do X' })).toBeInTheDocument()
  })

  it('shows the error and loads again on request', async () => {
    let attempts = 0
    const { user } = renderXRoutes({
      [roundsRoute]: () => {
        attempts += 1
        return attempts === 1 ? { status: 500, body: {} } : { body: { rounds: [] } }
      },
    })

    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByText(EMPTY_SENTENCE)).toBeInTheDocument()
    expect(await findCard()).toBeInTheDocument()
  })

  it('has no bar and no chapter navigation before the first round', async () => {
    renderXRounds([])

    expect(await screen.findByText(EMPTY_SENTENCE)).toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Rodada' })).not.toBeInTheDocument()
    expect(document.querySelector('[data-secao="barra"]')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Resumo' })).not.toBeInTheDocument()
  })

  it('shows the card with the prompt and the time when the list is approved', async () => {
    const { user, writeText } = renderXRoutes(noRounds)

    const prompt = await copyWith(user, writeText, 'Copiar prompt')
    const card = await findCardQueries()

    expect(prompt).toContain(PROJECT_ID)
    expect(card.getByText('Cole no Grok bot.')).toBeInTheDocument()
    expect(card.getByText(PILOT_TIME)).toBeInTheDocument()
    expect(card.queryByText(LOGIN_WORDS, { ignore: 'pre' })).not.toBeInTheDocument()
  })

  it('does not ask for a login in the card of a round', async () => {
    renderXRounds([buildPilotRound()])
    await findEnabledButton('Copiar prompt')
    const card = await findCardQueries()

    expect(card.getByText('Cole no Grok bot.')).toBeInTheDocument()
    expect(card.queryByText(LOGIN_WORDS, { ignore: 'pre' })).not.toBeInTheDocument()
  })

  it('keeps the prompt closed until it is asked for and closes it again', async () => {
    const { user, writeText } = renderXRoutes(noRounds)
    const prompt = await copyWith(user, writeText, 'Copiar prompt')
    const card = await findCard()
    const details = getDetails(card)

    expect(details).not.toHaveAttribute('open')
    expect(within(card).getByLabelText('Prompt da coleta do X').textContent).toBe(prompt)

    await user.click(within(card).getByText('Ver prompt'))
    await waitFor(() => expect(details).toHaveAttribute('open'))
    await user.click(within(card).getByText('Ver prompt'))
    await waitFor(() => expect(details).not.toHaveAttribute('open'))
  })

  it('opens the prompt to copy by hand when the clipboard refuses', async () => {
    const { user, writeText } = renderXRoutes(noRounds)
    writeText.mockRejectedValue(new Error('denied'))

    await user.click(await findEnabledButton('Copiar prompt'))
    const card = await findCard()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível copiar')
    expect(getDetails(card)).toHaveAttribute('open')
    expect(within(card).getByLabelText('Prompt da coleta do X')).toHaveTextContent(PROJECT_ID)
  })

  it.each<[string, XRound[]]>([
    ['without a round', []],
    ['with a round', [buildPilotRound()]],
  ])('locks the research and links to the competitors %s', async (_, rounds) => {
    renderXRounds(rounds, { approval: CompetitorApproval.PENDING })

    const link = await screen.findByRole('link', { name: 'Ir para Concorrentes' })

    expect(link).toHaveAttribute('href', `/projects/${PROJECT_ID}/competitors`)
    expect(screen.getByText(/Aprove a lista de concorrentes para liberar a pesquisa\./)).toBeInTheDocument()
    expect(queryCard()).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Copiar prompt' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Começar nova coleta' })).not.toBeInTheDocument()
  })

  it('says that the round does not exist and opens the latest one', async () => {
    const { user } = renderXRounds([buildPilotRound()], { search: '?round=gone' })
    expect(await findCard()).toBeInTheDocument()

    await user.click(await screen.findByRole('button', { name: 'Ver a mais recente' }))

    expect(await screen.findByRole('combobox', { name: 'Rodada' })).toHaveValue('round-1')
    expect(screen.queryByText('Esta rodada não existe')).not.toBeInTheDocument()
  })
})

describe('XPage research tabs', () => {
  it('shows the initial research only in its tab', async () => {
    const { user } = renderXRoutes({
      [roundsRoute]: { body: { rounds: [] } },
      [channelRoute]: { body: initialResearch },
    })

    expect(await screen.findByText(EMPTY_SENTENCE)).toBeInTheDocument()
    expect(await findCard()).toBeInTheDocument()
    expect(screen.queryByText(RATIONALE)).not.toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Pesquisa inicial' }))

    expect(await screen.findByText(RATIONALE)).toBeInTheDocument()
    expect(screen.getByText(/^Parcial sem login/)).toBeInTheDocument()
    expect(queryCard()).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Copiar prompt' })).not.toBeInTheDocument()
  })

  it('shows the initial research with its hypothesis link while a round is saved', async () => {
    const round = buildPilotRound()

    renderXRoutes(
      {
        ...buildRoundRoutes(round),
        [roundsRoute]: { body: { collectionFormat: 2, rounds: [round] } },
        [channelRoute]: { body: initialResearch },
      },
      '',
      'pesquisa-inicial',
    )

    const finding = (await screen.findByText(HYPOTHESIS_STATEMENT)).closest('li') as HTMLLIElement

    expect(within(finding).getByText('Hipótese')).toBeInTheDocument()
    expect(within(finding).getByRole('link', { name: HYPOTHESIS_URL })).toHaveAttribute('href', HYPOTHESIS_URL)
  })

  it('reopens the same round after a visit to the initial research', async () => {
    const newer = buildCompleteRound()
    const { user } = renderXRoutes(
      {
        ...buildRoundRoutes(newer),
        ...buildRoundRoutes(olderComplete),
        [roundsRoute]: { body: { collectionFormat: 2, rounds: [newer, olderComplete] } },
        [channelRoute]: { body: initialResearch },
      },
      '?round=round-0',
    )
    const picker = await screen.findByRole('combobox', { name: 'Rodada' })
    expect(picker).toHaveValue('round-0')

    await user.click(screen.getByRole('link', { name: 'Pesquisa inicial' }))
    expect(await screen.findByText(RATIONALE)).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Pesquisa avançada' }))

    expect(await screen.findByRole('combobox', { name: 'Rodada' })).toHaveValue('round-0')
  })

  it('shows the same path above both tabs', async () => {
    const { user } = renderXRoutes({
      ...noRounds,
      [channelRoute]: { status: 404, body: { error: { code: 'ANALYSIS_NOT_FOUND', message: 'Sem coleta' } } },
    })

    expect(await screen.findByText(EMPTY_SENTENCE)).toBeInTheDocument()
    expect(screen.getByText('Redes sociais / X')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Pesquisa inicial' }))

    expect(await screen.findByText('Este canal ainda não foi coletado.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar ao projeto' })).toHaveAttribute('href', `/projects/${PROJECT_ID}`)
    expect(screen.getByText('Redes sociais / X')).toBeInTheDocument()
  })
})

describe('XPage step card', () => {
  it.each<[string, XRound[], string, boolean]>([
    ['not done', [], 'not-done', true],
    ['partial', [buildPilotRound()], 'partial', true],
    ['done', [buildCompleteRound()], 'done', false],
    ['outdated', [buildCompleteRound({ staleSynthesis: true })], 'outdated', true],
  ])('says that the collection is %s', async (_, rounds, state, isNextStep) => {
    renderXRounds(rounds)
    const card = await findCard()

    expect(card).toHaveAttribute('data-estado', state)
    expect(within(card).queryAllByText('Próximo passo')).toHaveLength(isNextStep ? 1 : 0)
  })

  it('stays on screen while the round is loading', async () => {
    const round = buildPilotRound()
    const routes = buildRoundRoutes(round)
    const pending = Object.fromEntries(
      Object.keys(routes).map((key) => [key, () => new Promise<never>(() => undefined)]),
    )
    renderXRoutes({ [roundsRoute]: { body: { rounds: [round] } }, ...pending })

    expect(await findCard()).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Carregando a pesquisa do X' })).toBeInTheDocument()
  })

  it('stays on screen when the round fails to load', async () => {
    const round = buildPilotRound()
    const routes = buildRoundRoutes(round)
    const failing = Object.fromEntries(
      Object.keys(routes).map((key) => [key, { status: 500, body: {} }]),
    )
    renderXRoutes({ [roundsRoute]: { body: { rounds: [round] } }, ...failing })

    expect(await screen.findByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
    expect(await findCard()).toBeInTheDocument()
  })
})

describe('XPage banners', () => {
  it.each<[string, XRound, string]>([
    ['nothing saved yet', buildRound(), 'Coleta aberta, nada gravado ainda'],
    [
      'an old sample',
      buildPilotRound({ tool: XTool.CLAUDE_CODE }),
      'Amostra anterior, lida sem login. Não segue o método de 12 meses.',
    ],
    [
      'an interrupted collection',
      buildPilotRound({
        competitors: [
          buildCompetitor({
            stages: buildStages(XStageStatus.DONE, { [XStage.BEST]: XStageStatus.INTERRUPTED }),
          }),
        ],
      }),
      `A coleta parou em ${PILOT}: melhores posts. O que já foi lido está gravado. Copie o prompt para continuar.`,
    ],
    [
      'a running pilot',
      buildPilotRound({
        competitors: [
          buildCompetitor({
            stages: buildStages(XStageStatus.DONE, { [XStage.PEOPLE]: XStageStatus.NOT_STARTED }),
          }),
        ],
        missing: {
          competitors: [
            { name: PILOT, reason: XMissingReason.PARTIAL, stages: null },
            ...listMissing(OTHERS),
          ],
          creators: XMissingReason.NOT_SAVED,
          category: XMissingReason.NOT_SAVED,
          synthesis: XMissingReason.NOT_SAVED,
        },
      }),
      `Piloto em andamento. Ainda falta ler, sobre o ${PILOT}: quem fala pela empresa.`,
    ],
    [
      'only the pilot',
      buildPilotRound(),
      `1 de 6 gravado. Confira o ${PILOT} e copie o prompt para continuar.`,
    ],
    [
      'a partial collection',
      buildCompleteRound({
        status: XRoundStatus.PARTIAL,
        savedCompetitorsCount: 5,
        missing: {
          competitors: listMissing([COMPETITOR_NAMES[5]]),
          creators: null,
          category: null,
          synthesis: null,
        },
      }),
      `5 de 6 concorrentes gravados. Falta: ${COMPETITOR_NAMES[5]}.`,
    ],
  ])('shows one progress banner for %s', async (_, round, text) => {
    renderXRounds([round])
    await findHeader()

    const banners = within(getSection('avisos')).getAllByRole('status')

    expect(banners.map((banner) => banner.textContent)).toEqual([text])
  })

  it('shows no banner for a complete round', async () => {
    renderXRounds([buildCompleteRound()])
    await findHeader()

    const warnings = within(getSection('avisos'))

    expect(warnings.queryByRole('status')).not.toBeInTheDocument()
    expect(warnings.queryByRole('note')).not.toBeInTheDocument()
  })

  it('warns about example data and marks the round with the example seal', async () => {
    renderXRounds([buildCompleteRound({ tool: XTool.EXAMPLE })])
    const header = await findHeader()

    expect(screen.getByRole('note')).toHaveTextContent('Dados de exemplo. Não use para decidir.')
    expect(header.getByText('Exemplo', { selector: 'span' })).toBeInTheDocument()
    expect(screen.getByRole('note')).not.toHaveClass('sticky')
    expect(screen.getByText('exemplo', { selector: 'span' })).toBeInTheDocument()
  })

  it('warns that the synthesis is older than the data, after the progress banner', async () => {
    renderXRounds([buildPilotRound({ staleSynthesis: true })])
    await findHeader()

    const banners = within(getSection('avisos')).getAllByRole('status')

    expect(banners).toHaveLength(2)
    expect(banners[1]).toHaveTextContent(
      'Há dados mais novos que as conclusões. Copie o prompt para atualizar a síntese.',
    )
  })

  it('offers the last complete round while a new one is being collected', async () => {
    const { user } = renderXRounds([buildPilotRound(), olderComplete])

    await user.click(
      await screen.findByRole('button', { name: 'Ver a última completa, de 02/06/2026' }),
    )

    await waitFor(() =>
      expect(screen.getByRole('combobox', { name: 'Rodada' })).toHaveValue('round-0'),
    )
  })
})

describe('XPage header', () => {
  it('shows the status, the count, the period and the tool in one line', async () => {
    renderXRounds([buildPilotRound()])
    const header = await findHeader()

    expect(screen.getByRole('option')).toHaveTextContent(
      'Rodada 01/12/2026',
    )
    expect(header.getByText('Parcial').closest('p')).toHaveTextContent(
      'Parcial · 1 de 6 empresas · 01/12/2025 a 01/12/2026 · Grok bot',
    )
    expect(header.getByText('Recentes: até 90 dias antes de cada leitura.')).toBeInTheDocument()
    expect(
      header.getByText('Primeira coleta: ainda não há com o que comparar'),
    ).toBeInTheDocument()
  })

  it('comes after the chapter bar and before the first chapter', async () => {
    renderXRounds([buildPilotRound()])
    await findEnabledButton('Copiar prompt')

    const bar = screen.getByRole('navigation', { name: 'Capítulos da pesquisa' })
    const status = screen.getByText('01/12/2025 a 01/12/2026')
    const strip = getSection('faixa')
    const firstChapter = screen.getByRole('region', { name: 'Resumo' })

    expect(bar.compareDocumentPosition(status)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(bar.compareDocumentPosition(strip)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(strip.compareDocumentPosition(firstChapter)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('keeps the progress and the comparison in one strip, without buttons', async () => {
    renderXRounds([buildPilotRound()])
    await findEnabledButton('Copiar prompt')

    const strip = within(getSection('faixa'))

    expect(strip.getByRole('status')).toHaveTextContent('1 de 6 gravado.')
    expect(strip.getByText('Primeira coleta: ainda não há com o que comparar')).toBeInTheDocument()
    expect(strip.queryByRole('button')).not.toBeInTheDocument()
  })

  it.each<[string, XRound]>([
    ['Faltam até 11 dias de coleta.', buildPilotRound()],
    [
      'Falta até 1 dia de coleta.',
      buildCompleteRound({
        status: XRoundStatus.PARTIAL,
        missing: {
          competitors: [
            {
              name: PILOT,
              reason: XMissingReason.PARTIAL,
              stages: buildStages(XStageStatus.DONE, {
                [XStage.PEOPLE]: XStageStatus.NOT_STARTED,
              }),
            },
          ],
          creators: null,
          category: null,
          synthesis: null,
        },
      }),
    ],
  ])('says "%s" for what the round still lacks', async (text, round) => {
    renderXRounds([round])
    await findEnabledButton('Copiar prompt')
    const card = await findCardQueries()

    expect(await card.findByText(text)).toBeInTheDocument()
  })

  it.each<[string, XRound]>([
    ['a complete round', buildCompleteRound()],
    ['an example round', buildPilotRound({ tool: XTool.EXAMPLE })],
    ['an old sample', buildPilotRound({ tool: XTool.CLAUDE_CODE })],
  ])('estimates no collection days for %s', async (_, round) => {
    renderXRounds([round])
    await findEnabledButton('Copiar prompt')
    const card = await findCardQueries()

    expect(card.queryByText(/de coleta\.$/)).not.toBeInTheDocument()
  })

  it('tells apart two rounds started on the same day', async () => {
    renderXRounds([buildPilotRound(), buildCompleteRound({ id: 'round-0' })])
    await findHeader()

    const labels = screen.getAllByRole('option').map((option) => option.textContent)

    expect(new Set(labels).size).toBe(2)
    expect(labels[0]).toMatch(/^Rodada 01\/12\/2026 · Rodada . de 2/)
  })

  it('shows the date of the previous round', async () => {
    renderXRounds([buildPilotRound(), olderComplete], {
      indicators: buildIndicators({ previousRoundId: 'round-0' }),
    })
    const header = await findHeader()

    expect(header.getByText('Rodada anterior: 02/06/2026')).toBeInTheDocument()
  })

  it('keeps the screen when only the indicators fail', async () => {
    const round = buildPilotRound()
    const routes = buildRoundRoutes(round)
    const indicatorsKey = Object.keys(routes).find((key) => key.endsWith('/indicators')) as string
    renderXRoutes({
      ...routes,
      [indicatorsKey]: { status: 500, body: {} },
      [roundsRoute]: { body: { rounds: [round] } },
    })
    const header = await findHeader()

    expect(header.getByText('Rodada anterior: não foi possível carregar')).toBeInTheDocument()
  })
})

describe('XPage collection prompt', () => {
  it.each<[string, XRound]>([
    ['termina o piloto', buildRound()],
    ['continua a coleta', buildPilotRound()],
    ['abre uma nova rodada', buildCompleteRound()],
    ['começa pelo piloto', buildCompleteRound({ tool: XTool.EXAMPLE })],
  ])('says that the prompt "%s"', async (description, round) => {
    renderXRounds([round])
    await findEnabledButton('Copiar prompt')
    const card = await findCard()
    const note = await within(card).findByText(`O prompt ${description}.`)

    expect(getDetails(card)).toContainElement(note)
  })

  it('offers a new collection while the last one is partial, keeping what was saved', async () => {
    const { user, writeText } = renderXRounds([buildPilotRound()])
    await findHeader()

    const continuePrompt = await copyWith(user, writeText, 'Copiar prompt')
    const newPrompt = await copyWith(user, writeText, 'Começar nova coleta')

    expect(continuePrompt).toContain('round-1')
    expect(newPrompt).toContain(PROJECT_ID)
    expect(newPrompt).not.toBe(continuePrompt)
    expect(screen.getByText('A coleta parcial fica guardada. Nada é apagado.')).toBeInTheDocument()
  })

  it('has no new collection action once the last one is complete', async () => {
    renderXRounds([buildCompleteRound()])
    await findHeader()

    expect(await findEnabledButton('Copiar prompt')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Começar nova coleta' }),
    ).not.toBeInTheDocument()
  })

  it('follows the situation of the project while an old round is open', async () => {
    const { user, writeText } = renderXRounds([buildPilotRound(), olderComplete], {
      search: '?round=round-0',
    })
    await findHeader()

    const prompt = await copyWith(user, writeText, 'Copiar prompt')

    expect(prompt).toContain('round-1')
    expect(prompt).not.toContain('round-0')
    expect(screen.getByRole('button', { name: 'Começar nova coleta' })).toBeEnabled()
  })

  it('shows the prompt to copy by hand when the clipboard refuses', async () => {
    const { user, writeText } = renderXRounds([buildCompleteRound()])
    writeText.mockRejectedValue(new Error('denied'))

    await user.click(await findEnabledButton('Copiar prompt'))

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível copiar')
    const card = await findCard()
    expect(getDetails(card)).toHaveAttribute('open')
    expect(card.querySelector('pre')).toHaveTextContent(PROJECT_ID)
  })
})

describe('XPage chapters and companies', () => {
  it('shows the nine chapters and lists each competitor in the given order', async () => {
    renderXRounds([
      buildPilotRound({
        missing: {
          competitors: [
            { name: PILOT, reason: XMissingReason.PARTIAL, stages: null },
            ...listMissing(OTHERS),
          ],
          creators: null,
          category: null,
          synthesis: null,
        },
      }),
    ])
    await findHeader()

    const navigation = screen.getByRole('navigation', { name: 'Capítulos da pesquisa' })
    const chapters = within(navigation)
      .getAllByRole('button')
      .map((button) => button.textContent)
    expect(chapters).toEqual(CHAPTER_LABELS)
    for (const label of CHAPTER_LABELS) {
      expect(screen.getAllByRole('region', { name: label })[0]).toBeInTheDocument()
    }
    const companies = within(screen.getByRole('group', { name: 'Empresa' }))
      .getAllByRole('button')
      .map((button) => button.textContent)
    expect(companies).toEqual([
      `${PILOT}, parcial`,
      ...OTHERS.map((name) => `${name}, não lida`),
    ])
    expect(getCompany(PILOT)).toHaveAttribute('aria-pressed', 'true')
  })

  it('waits for the pilot to be checked in a company not read yet', async () => {
    const { user } = renderXRounds([buildPilotRound()])
    await findHeader()

    await user.click(getCompany(OTHERS[0]))

    expect(getCompany(OTHERS[0])).toHaveAttribute('aria-pressed', 'true')
    expect(getChapter('Empresas').getByText(WAITS_FOR_PILOT)).toBeInTheDocument()
  })

  it('says the creators were not read yet while the pilot waits', async () => {
    renderXRounds([buildPilotRound()])
    await findHeader()

    expect(
      getChapter('Criadores').getByText(/^Ainda não lido\. Vai mostrar quem faz vídeo sobre isso/),
    ).toBeInTheDocument()
    expect(getChapter('Criadores').queryByText(WAITS_FOR_PILOT)).not.toBeInTheDocument()
  })

  it('opens the pilot competitor while the others wait', async () => {
    renderXRounds([buildPilotRound()])
    await findHeader()

    expect(getCompany(PILOT)).toHaveAttribute('aria-pressed', 'true')
    expect(getChapter('Empresas').queryByText(WAITS_FOR_PILOT)).not.toBeInTheDocument()
  })

  it('keeps the company when the other round has the competitor', async () => {
    const { user } = renderXRounds([buildPilotRound(), olderComplete])
    await findHeader()
    await user.click(getCompany(OTHERS[0]))

    await user.selectOptions(screen.getByRole('combobox', { name: 'Rodada' }), 'round-0')
    await findHeader()

    await waitFor(() => expect(getCompany(OTHERS[0])).toHaveAttribute('aria-pressed', 'true'))
  })

  it('goes back to the first read company when the other round lacks the selected one', async () => {
    const shorter = buildCompleteRound({
      id: 'round-0',
      startedAt: '2026-06-02T12:00:00.000Z',
      expectedCompetitors: [{ name: PILOT, normalizedName: PILOT.toLowerCase() }],
      expectedCompetitorsCount: 1,
    })
    const { user } = renderXRounds([buildPilotRound(), shorter])
    await findHeader()
    await user.click(getCompany(OTHERS[0]))

    await user.selectOptions(screen.getByRole('combobox', { name: 'Rodada' }), 'round-0')
    await findHeader()

    await waitFor(() => expect(getCompany(PILOT)).toHaveAttribute('aria-pressed', 'true'))
  })
})

describe('collected material on the X page', () => {
  const countsPath = API_ROUTES.researchMaterials.counts(PROJECT_ID, 'x')
  const withMaterial = { [`GET ${countsPath}`]: { body: { counts: [{ kind: 'post', count: 2 }] } } }

  it('closes the advanced research tab with the collected material, after the research', async () => {
    renderXRoutes({ ...noRounds, ...withMaterial })

    const empty = await screen.findByText(EMPTY_SENTENCE)
    const section = await screen.findByRole('region', { name: 'Material coletado' })

    expect(empty.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('stays out of the initial research tab', async () => {
    const view = renderXRoutes({ ...noRounds, ...withMaterial }, '', 'pesquisa-inicial')

    await screen.findByRole('heading', { level: 1, name: /X/ })
    await letQueriesRender()

    expect(screen.queryByRole('region', { name: 'Material coletado' })).not.toBeInTheDocument()
    expect(view.requestsTo('GET', countsPath)).toHaveLength(0)
  })

  it('shows neither section nor warning for a project without material', async () => {
    const view = renderXRoutes(noRounds)

    await screen.findByText(EMPTY_SENTENCE)
    await waitFor(() => expect(view.requestsTo('GET', countsPath)).toHaveLength(1))
    await letQueriesRender()

    expect(screen.queryByRole('region', { name: 'Material coletado' })).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
