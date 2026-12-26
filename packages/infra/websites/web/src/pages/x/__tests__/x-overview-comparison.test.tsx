import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { XProfileStatus, XSignalKind, type XSignal } from '@/api/models/x-competitor'
import type { XCompetitor, XIndicators, XRound } from '@/api/models/x'
import { XIndicatorNote, XIndicatorUnit, type XPostIndicator } from '@/api/models/x-indicators'
import { API_ROUTES } from '@/api/routes'
import {
  buildIndicators,
  buildRoundRoutes,
  PROJECT_ID,
  renderXRoutes,
  renderXRounds,
  roundsRoute,
} from '@/pages/x/__tests__/x-render-page'
import { buildCompetitor, buildIndicator, buildRound } from '@/pages/x/__tests__/x-util-fixtures'

const BEST_URL = 'https://x.com/tldv/status/2'

function buildSignals(topic: string, kind: XSignalKind, count: number) {
  return Array.from({ length: count }, () => ({ topic, kind }) as XSignal)
}

function buildAccount(overrides: Partial<XCompetitor> = {}) {
  return buildCompetitor({
    name: 'tl;dv',
    profile: { status: XProfileStatus.FOUND, countsApproximate: true } as XCompetitor['profile'],
    signals: [
      ...buildSignals('Preço', XSignalKind.PRAISE, 5),
      ...buildSignals('Idioma', XSignalKind.QUESTION, 2),
      ...buildSignals('Bot na reunião', XSignalKind.COMPLAINT, 2),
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
    buildIndicator({ key: key('followers'), value: 16800, previous: 16500, sample: 1 }),
    buildIndicator({ key: key('postsPerWeek'), value: 2, sample: 32 }),
    buildIndicator({
      key: key('medianInteractions'),
      value: 38,
      sample: 2,
      note: XIndicatorNote.FEW_POSTS,
    }),
    buildIndicator({ key: key('year/topInteractions'), value: 900 }),
    buildIndicator({
      key: key('group/opening/demo/yield'),
      value: 1.7,
      unit: XIndicatorUnit.RATIO,
    }),
    buildIndicator({
      key: key('group/opening/question/yield'),
      value: 3,
      unit: XIndicatorUnit.RATIO,
      note: XIndicatorNote.FEW_POSTS,
    }),
  ],
  posts: [
    { competitor: 'tl;dv', url: 'https://x.com/tldv/status/1', interactions: 10, quarterRank: 1 },
    { competitor: 'tl;dv', url: BEST_URL, interactions: 900, quarterRank: 2 },
    { competitor: 'tl;dv', url: 'https://x.com/tldv/status/3', interactions: 999, quarterRank: null },
  ] as XPostIndicator[],
} as Partial<XIndicators>)

function findComparison() {
  return screen.findByRole('region', { name: 'Comparação' })
}

function findRow(section: HTMLElement, name: string) {
  return within(section).getByRole('row', { name: new RegExp(`^${name} →`) })
}

describe('X overview: comparison', () => {
  it('compares the numbers of each competitor with the sample and the change', async () => {
    renderXRounds([buildRound({ competitors: [buildAccount()] })], { indicators })

    const row = findRow(await findComparison(), 'tl;dv')

    expect(row).toHaveTextContent('≈ 16,8 mil')
    expect(row).toHaveTextContent('(≈ +300)')
    expect(row).toHaveTextContent('32 posts')
    expect(row).toHaveTextContent('poucos posts (2)')
    expect(row).toHaveTextContent('Demonstração, 1,7×')
    expect(row).toHaveTextContent('Bot na reunião')
    expect(within(row).getByRole('link', { name: 'Abrir no X' })).toHaveAttribute('href', BEST_URL)
  })

  it('writes the change of followers as approximate when the previous count was', async () => {
    const competitor = buildAccount({
      profile: { status: XProfileStatus.FOUND, countsApproximate: false } as XCompetitor['profile'],
    })
    const round = buildRound({ competitors: [competitor] })

    renderXRoutes({
      [roundsRoute]: { body: { rounds: [round as XRound] } },
      ...buildRoundRoutes(round, indicators),
      [`GET ${API_ROUTES.xResearch.competitor(PROJECT_ID, 'round-0', 'tl;dv')}`]: {
        body: buildAccount(),
      },
    })
    const row = findRow(await findComparison(), 'tl;dv')

    expect(await within(row).findByText('(≈ +300)')).toBeVisible()
  })

  it('notes how many posts each saved account has', async () => {
    renderXRounds([buildRound({ competitors: [buildAccount()] })], { indicators })

    const section = await findComparison()

    expect(
      await within(section).findByText(/Posts próprios no período que entram na conta/),
    ).toHaveTextContent('tl;dv 2. Total: 2.')
  })

  it('says why a competitor has no numbers', async () => {
    const competitors = [
      buildAccount({
        name: 'Fathom',
        profile: { status: XProfileStatus.NOT_FOUND } as XCompetitor['profile'],
      }),
      buildAccount({
        name: 'Otter',
        profile: { status: XProfileStatus.UNAVAILABLE } as XCompetitor['profile'],
      }),
    ]
    renderXRounds([buildRound({ competitors })], { indicators })

    const section = await findComparison()

    expect(within(section).getAllByRole('row')).toHaveLength(7)
    expect(findRow(section, 'Fathom')).toHaveTextContent('Sem conta encontrada')
    expect(findRow(section, 'Otter')).toHaveTextContent('Conta indisponível')
    expect(findRow(section, 'Grain')).toHaveTextContent('Ainda não coletado')
  })

  it('selects the company and scrolls to the companies chapter when the row is clicked', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    renderXRounds([buildRound({ competitors: [buildAccount()] })], { indicators })
    const row = findRow(await findComparison(), 'Grain')
    const picker = within(screen.getByRole('group', { name: 'Empresa' }))
    expect(picker.getByRole('button', { name: /^Grain/ })).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(within(row).getByText('Ainda não coletado'))

    expect(picker.getByRole('button', { name: /^Grain/ })).toHaveAttribute('aria-pressed', 'true')
    expect(scrollIntoView.mock.contexts[0]).toBe(screen.getByRole('region', { name: 'Empresas' }))
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })
})
