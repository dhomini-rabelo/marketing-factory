import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { XMentionGroup, XMissingReason, XStage, XStageStatus } from '@/api/models/x'
import {
  XProfileStatus,
  XSearchOutcome,
  XSignalKind,
  XSignalOrigin,
  type XMention,
  type XMentionSearch,
  type XSignal,
} from '@/api/models/x-competitor'
import type { XCompetitor, XIndicators, XRound } from '@/api/models/x'
import { XIndicatorNote } from '@/api/models/x-indicators'
import { API_ROUTES } from '@/api/routes'
import {
  buildIndicators,
  buildRoundRoutes,
  PROJECT_ID,
  renderXRoutes,
  renderXRounds,
  roundsRoute,
} from '@/pages/x/__tests__/x-render-page'
import {
  buildCompetitor,
  buildIndicator,
  buildRound,
  buildStages,
  listMissing,
} from '@/pages/x/__tests__/x-util-fixtures'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { renderXChapter } from '@/pages/x/__tests__/x-render-chapter'
import { XComparison } from '@/pages/x/components/overview/x-comparison'

const COMPLAINT_URL = 'https://x.com/ana/status/11'
const PRAISE_URL = 'https://x.com/bia/status/12'
const STACKED_SEPARATOR_CLASS = "max-sm:before:content-['_·_']"

function buildSignal(topic: string, kind: XSignalKind, sourceUrl: string) {
  return { topic, kind, sourceUrl, origin: XSignalOrigin.MENTION } as XSignal
}

function buildAccount(overrides: Partial<XCompetitor> = {}) {
  return buildCompetitor({
    name: 'tl;dv',
    profile: {
      status: XProfileStatus.FOUND,
      countsApproximate: true,
    } as XCompetitor['profile'],
    positioning: {
      promise: { text: 'Reuniões sem anotar', evidenceUrls: [] },
    } as unknown as XCompetitor['positioning'],
    mentions: [COMPLAINT_URL, PRAISE_URL].map((url) => ({ url }) as XMention),
    signals: [
      buildSignal('Bot na reunião', XSignalKind.COMPLAINT, COMPLAINT_URL),
      buildSignal('Preço', XSignalKind.QUESTION, PRAISE_URL),
      buildSignal('Preço', XSignalKind.QUESTION, PRAISE_URL),
    ],
    ...overrides,
  })
}

function key(path: string) {
  return `competitor/tl%3Bdv/${path}`
}

const indicators = buildIndicators({
  previousRoundId: 'round-0',
  indicators: [
    buildIndicator({
      key: key('followers'),
      value: 16800,
      previous: 16500,
      sample: 1,
    }),
    buildIndicator({ key: key('postsPerWeek'), value: 2, sample: 32 }),
    buildIndicator({ key: key('people/active'), value: 4 }),
    buildIndicator({ key: key('mentions/brandResponse/replied'), value: 3 }),
  ],
  mentions: [
    {
      competitor: 'tl;dv',
      url: COMPLAINT_URL,
      group: XMentionGroup.COMPLAINTS,
    },
    { competitor: 'tl;dv', url: PRAISE_URL, group: XMentionGroup.PRAISE },
  ] as XIndicators['mentions'],
} as Partial<XIndicators>)

function buildReadRound(competitors: XCompetitor[]) {
  return buildRound({
    competitors,
    missing: {
      competitors: listMissing(['Grain', 'Otter']),
      creators: XMissingReason.NOT_SAVED,
      category: XMissingReason.NOT_SAVED,
      synthesis: XMissingReason.NOT_SAVED,
    },
  })
}

function findComparison() {
  return screen.findByRole('region', { name: 'As empresas lado a lado' })
}

function findRow(section: HTMLElement, name: string) {
  return within(section).getByRole('row', { name: new RegExp(`^${name} `) })
}

describe('X overview: companies side by side', () => {
  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })

  it('puts the numbers, the main complaint and the public reply of each company in one row', async () => {
    renderXChapter(<XComparison />, buildReadRound([buildAccount()]), indicators)

    const row = findRow(await findComparison(), 'tl;dv')
    const cells = within(row).getAllByRole('cell')

    expect(cells[1]).toHaveTextContent('32 posts')
    expect(within(cells[1]).getByText('32 posts')).toHaveClass(STACKED_SEPARATOR_CLASS)
    expect(cells[2]).toHaveTextContent('4')
    expect(cells[3]).toHaveTextContent(/^Menções: 2$/)
    expect(cells[4]).toHaveTextContent(/^Principal queixa: Bot na reunião$/)
    expect(cells[5]).toHaveTextContent('3 respondidas')
  })

  it('says what is lacking when the public reply was not calculated', async () => {
    const rate = buildIndicator({
      key: buildXCompetitorKey('tl;dv', 'mentions/replyRate/all'),
      value: null,
      note: XIndicatorNote.NOT_CALCULATED,
    })
    renderXChapter(
      <XComparison />,
      buildReadRound([buildAccount({ stages: buildStages(XStageStatus.DONE) })]),
      buildIndicators({ indicators: [rate] }),
    )

    const reply = within(findRow(await findComparison(), 'tl;dv')).getAllByRole('cell')[5]

    await waitFor(() =>
      expect(reply).toHaveTextContent(
        'não calculadoFaltam menções com a resposta da marca conferida para calcular',
      ),
    )
    expect(within(reply).getByText(/^Faltam menções/)).toHaveClass(STACKED_SEPARATOR_CLASS)
  })

  it('leaves a company not read out of the table and says it apart', async () => {
    renderXChapter(<XComparison />, buildReadRound([buildAccount()]), indicators)

    const section = await findComparison()

    expect(within(section).getAllByRole('row')).toHaveLength(2)
    expect(within(section).getByText('Ainda não lidas: Grain, Otter')).toBeVisible()
  })

  it('shows what is absent as absent, never as zero', async () => {
    const stages = buildStages(XStageStatus.DONE, {
      [XStage.PEOPLE]: XStageStatus.NOT_STARTED,
    })
    const failed = {
      outcome: XSearchOutcome.OPERATOR_FAILED,
      resultsRead: 0,
    } as XMentionSearch
    const competitors = [
      buildAccount({
        stages,
        mentions: [],
        signals: [],
        mentionSearches: [failed],
      }),
      buildAccount({
        name: 'Fathom',
        stages: buildStages(XStageStatus.NOT_STARTED),
        profile: { status: XProfileStatus.NOT_FOUND } as XCompetitor['profile'],
        mentions: [],
        signals: [],
      }),
    ]
    renderXChapter(<XComparison />, buildReadRound(competitors))

    const section = await findComparison()
    const first = within(findRow(section, 'tl;dv')).getAllByRole('cell')
    const second = within(findRow(section, 'Fathom')).getAllByRole('cell')

    expect(first[1]).toHaveTextContent('não calculado')
    expect(first[2]).toHaveTextContent('ainda não lido')
    expect(first[3]).toHaveTextContent(/^Menções: uma busca não funcionou$/)
    expect(second[1]).toHaveTextContent('Sem conta encontrada')
    expect(second[3]).toHaveTextContent(/^Menções: ainda não lido$/)
    expect(second[4]).toHaveTextContent(/^Principal queixa: ainda não lido$/)
  })

  it('opens the row on the promise and the followers, and picks the company from it', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    const round = buildReadRound([buildAccount({ mentions: [], signals: [] })])
    renderXRoutes({
      [roundsRoute]: { body: { rounds: [round as XRound] } },
      ...buildRoundRoutes(round, indicators),
      [`GET ${API_ROUTES.xResearch.competitor(PROJECT_ID, 'round-0', 'tl;dv')}`]: {
        body: buildAccount({ mentions: [], signals: [] }),
      },
    })
    const section = await findComparison()

    await userEvent.click(within(section).getByRole('button', { name: /abrir/ }))

    expect(within(section).getByText('Promessa: Reuniões sem anotar')).toBeVisible()
    expect(await within(section).findByText('(≈ +300)')).toBeVisible()

    await userEvent.click(within(section).getByRole('button', { name: 'Ver a ficha' }))

    const picker = within(screen.getByRole('group', { name: 'Empresa' }))
    expect(picker.getByRole('button', { name: /^tl;dv/ })).toHaveAttribute('aria-pressed', 'true')
    expect(scrollIntoView.mock.contexts[0]).toBe(screen.getByRole('region', { name: 'Empresas' }))
  })

  it('orders the blocks of the chapter and offers one button for each', async () => {
    renderXRounds([buildReadRound([buildAccount({ mentions: [], signals: [] })])], { indicators })
    await findComparison()
    const chapter = screen.getAllByRole('region', { name: 'Resumo' })[0]!
    expect(chapter).toHaveAttribute('id', 'x-visao-geral')
    const titles = [
      'Conclusões',
      'As empresas lado a lado',
      'O público em três frases',
      'O que foi lido',
    ]

    const headings = within(chapter)
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent)

    expect(headings.filter((heading) => titles.includes(heading ?? ''))).toEqual(titles)
    for (const name of titles) {
      expect(within(chapter).getByRole('button', { name })).toBeInTheDocument()
    }
  })
})
