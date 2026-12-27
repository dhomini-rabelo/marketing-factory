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
import {
  buildIndicators,
  buildRoundRoutes,
  channelRoute,
  competitorsRoute,
  buildCompetitorsList,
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
const EMPTY_TITLE = 'Comece pela pesquisa do X'
const EMPTY_STEPS = [
  '1Entre no X com a sua conta.',
  '2Copie o prompt.',
  '3Cole no Grok bot.',
  '4Volte aqui para ver a rodada.',
]
const PILOT_TIME = `Primeiro o piloto: só ${PILOT}, 2 dias. Depois, até 13 dias, com até 300 posts por dia.`
const COLLECT_RISK = 'Ir devagar não garante que o X não bloqueie ou suspenda a conta.'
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

function getSection(name: 'avisos' | 'barra' | 'faixa'): HTMLElement {
  const section = document.querySelector<HTMLElement>(`[data-secao="${name}"]`)

  if (!section) {
    throw new Error(`Section ${name} is not on screen`)
  }

  return section
}

async function findHeader() {
  await screen.findByRole('combobox', { name: 'Rodada' })
  return within(getSection('barra'))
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
  'Visão geral',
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

    expect(await screen.findByRole('heading', { name: EMPTY_TITLE })).toBeInTheDocument()
  })

  it('has no bar and no chapter navigation before the first round', async () => {
    renderXRounds([])

    expect(await screen.findByRole('heading', { name: EMPTY_TITLE })).toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Rodada' })).not.toBeInTheDocument()
    expect(document.querySelector('[data-secao="barra"]')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Visão geral' })).not.toBeInTheDocument()
  })

  it('shows the prompt, the steps, the time and the risk when the list is approved', async () => {
    const { user, writeText } = renderXRoutes({
      [roundsRoute]: { body: { rounds: [] } },
      [channelRoute]: { status: 404, body: {} },
    })

    const prompt = await copyWith(user, writeText, 'Copiar prompt')

    expect(prompt).toContain(PROJECT_ID)
    expect(screen.getByRole('heading', { name: EMPTY_TITLE })).toBeInTheDocument()
    expect(screen.getByText('ainda não há rodada')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(EMPTY_STEPS)
    expect(screen.getByText(PILOT_TIME)).toBeInTheDocument()
    expect(screen.getByText(COLLECT_RISK)).toBeInTheDocument()
  })

  it('keeps the prompt closed until it is asked for and closes it again', async () => {
    const { user, writeText } = renderXRoutes({
      [roundsRoute]: { body: { rounds: [] } },
      [channelRoute]: { status: 404, body: {} },
    })
    const prompt = await copyWith(user, writeText, 'Copiar prompt')
    const open = screen.getByRole('button', { name: '▸ Ver o prompt' })
    const text = document.querySelector('pre') as HTMLPreElement

    expect(open).toHaveAttribute('aria-expanded', 'false')
    expect(text).toHaveAttribute('aria-hidden', 'true')
    expect(text.textContent).toBe(prompt)

    await user.click(open)

    const close = screen.getByRole('button', { name: '▾ Ocultar o prompt' })
    expect(close).toHaveAttribute('aria-expanded', 'true')
    expect(text).toHaveAttribute('aria-hidden', 'false')

    await user.click(close)

    expect(text).toHaveAttribute('aria-hidden', 'true')
  })

  it('opens the prompt to copy by hand when the clipboard refuses', async () => {
    const { user, writeText } = renderXRoutes({
      [roundsRoute]: { body: { rounds: [] } },
      [channelRoute]: { status: 404, body: {} },
    })
    writeText.mockRejectedValue(new Error('denied'))

    await user.click(await findEnabledButton('Copiar prompt'))

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível copiar')
    expect(screen.getByRole('button', { name: '▾ Ocultar o prompt' })).toBeInTheDocument()
    expect(document.querySelector('pre')).toHaveAttribute('aria-hidden', 'false')
    expect(document.querySelector('pre')).toHaveTextContent(PROJECT_ID)
  })

  it('locks the prompt and links to the competitors while the list is not approved', async () => {
    renderXRoutes({
      [roundsRoute]: { body: { rounds: [] } },
      [competitorsRoute]: { body: buildCompetitorsList(CompetitorApproval.PENDING) },
      [channelRoute]: { status: 404, body: {} },
    })

    const link = await screen.findByRole('link', { name: 'Ir para Concorrentes' })

    expect(link).toHaveAttribute('href', `/projects/${PROJECT_ID}/competitors`)
    expect(screen.queryByRole('button', { name: 'Copiar prompt' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Aprove a lista/ })).toBeDisabled()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(EMPTY_STEPS)
    expect(screen.queryByRole('button', { name: /Ver o prompt/ })).not.toBeInTheDocument()
    expect(document.querySelector('pre')).not.toBeInTheDocument()
  })

  it('keeps the old synthesis of the channel below the prompt', async () => {
    renderXRoutes({
      [roundsRoute]: { body: { rounds: [] } },
      [channelRoute]: {
        body: {
          channel: 'x',
          partial: true,
          score: 6,
          rationale: 'Três concorrentes postam toda semana.',
          bestContent: { type: 'Vídeo curto', evidence: 'Mais respostas.', basis: 'fact' },
          findings: [],
          collectedAt: '2026-03-15T12:00:00.000Z',
        },
      },
    })

    expect(await screen.findByText('Três concorrentes postam toda semana.')).toBeInTheDocument()
    expect(screen.getByText(/^Parcial sem login/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copiar prompt' })).toBeInTheDocument()
  })

  it('says that the round does not exist and opens the latest one', async () => {
    const { user } = renderXRounds([buildPilotRound()], { search: '?round=gone' })

    await user.click(await screen.findByRole('button', { name: 'Ver a mais recente' }))

    expect(await screen.findByRole('combobox', { name: 'Rodada' })).toHaveValue('round-1')
    expect(screen.queryByText('Esta rodada não existe')).not.toBeInTheDocument()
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

  it('keeps the progress, the comparison and the buttons in one strip', async () => {
    renderXRounds([buildPilotRound()])
    await findEnabledButton('Copiar prompt')

    const strip = within(getSection('faixa'))

    expect(strip.getByRole('status')).toHaveTextContent('1 de 6 gravado.')
    expect(strip.getByText('Primeira coleta: ainda não há com o que comparar')).toBeInTheDocument()
    expect(strip.getByRole('button', { name: 'Copiar prompt' })).toBeEnabled()
    expect(strip.getByRole('button', { name: 'Começar nova coleta' })).toBeInTheDocument()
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
    const header = await findHeader()

    expect(header.getByText(text)).toBeInTheDocument()
  })

  it.each<[string, XRound]>([
    ['a complete round', buildCompleteRound()],
    ['an example round', buildPilotRound({ tool: XTool.EXAMPLE })],
    ['an old sample', buildPilotRound({ tool: XTool.CLAUDE_CODE })],
  ])('estimates no collection days for %s', async (_, round) => {
    renderXRounds([round])
    const header = await findHeader()

    expect(header.queryByText(/de coleta\.$/)).not.toBeInTheDocument()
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
    const header = await findHeader()

    expect(await header.findByText(description)).toBeInTheDocument()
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

  it('locks both actions while the competitors list is not approved', async () => {
    renderXRounds([buildPilotRound()], { approval: CompetitorApproval.PENDING })
    const header = await findHeader()

    expect(
      await header.findByText('Aprove a lista de concorrentes para liberar'),
    ).toBeInTheDocument()
    expect(header.getByRole('button', { name: 'Copiar prompt' })).toBeDisabled()
    expect(header.getByRole('button', { name: 'Começar nova coleta' })).toBeDisabled()
  })

  it('shows the prompt to copy by hand when the clipboard refuses', async () => {
    const { user, writeText } = renderXRounds([buildCompleteRound()])
    writeText.mockRejectedValue(new Error('denied'))

    await user.click(await findEnabledButton('Copiar prompt'))

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível copiar')
    expect(getSection('barra').querySelector('pre')).toHaveTextContent(PROJECT_ID)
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
      expect(screen.getByRole('region', { name: label })).toBeInTheDocument()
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
