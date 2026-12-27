import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import { XEventKind, XMentionStance } from '@/api/models/x-competitor'
import {
  buildFoundCompetitor,
  buildPost,
  NAME,
  postUrl,
} from '@/pages/x/__tests__/x-competitor-fixtures'
import { renderXChapter } from '@/pages/x/__tests__/x-render-chapter'
import { buildIndicators } from '@/pages/x/__tests__/x-render-page'
import { buildIndicator, buildRound, buildStages } from '@/pages/x/__tests__/x-util-fixtures'
import { XMomentsBlocks } from '@/pages/x/components/chapters/moments/x-moments-blocks'
import { XMomentsChapter } from '@/pages/x/components/chapters/moments/x-moments-chapter'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

const MENTION_URL = 'https://x.com/maria_silva/status/900'
const REPRESENTATIVE_URL = 'https://x.com/raph/status/901'
const UNKNOWN_URL = 'https://x.com/outro/status/902'

const MONTH_COUNTS = {
  '2026-01': 3,
  '2026-03': 4,
  '2026-04': 3,
  '2026-06': 4,
  '2026-07': 2,
  '2026-08': 5,
  '2026-09': 3,
  '2026-10': 4,
  '2026-11': 2,
  '2026-12': 6,
}

function monthIndicators(counts: Record<string, number | null>) {
  return buildIndicators({
    indicators: Object.entries(counts).map(([month, value]) =>
      buildIndicator({ key: buildXCompetitorKey(NAME, `mentions/month/${month}`), value }),
    ),
  })
}

const mention = {
  url: MENTION_URL,
  author: 'Maria Silva',
  publishedAt: '2026-03-11T12:00:00.000Z',
  text: 'O tl;dv saiu do ar hoje',
  textPt: null,
  language: 'pt',
  stance: XMentionStance.CRITICISM,
  rivals: [],
  metrics: { views: 12000, likes: 4, replies: 1, reposts: 0, bookmarks: 0 },
  metricsApproximate: true,
  speaker: null,
  switch: null,
  brandResponse: null,
  eventId: 'outage',
}

const TLDV = (overrides: Partial<XCompetitor> = {}) =>
  buildFoundCompetitor({
    period: { start: '2025-12-02', end: '2026-12-01' },
    posts: [buildPost(1, { textTruncated: true, metricsApproximate: true })],
    representatives: [
      {
        handle: 'raph',
        name: 'Raph',
        url: 'https://x.com/raph',
        posts: [{ ...buildPost(2), url: REPRESENTATIVE_URL, text: 'Voltamos' }],
      },
    ] as unknown as XCompetitor['representatives'],
    mentions: [mention],
    events: [
      {
        id: 'launch',
        kind: XEventKind.LAUNCH,
        date: '2026-10-01',
        title: 'Lançou o agente',
        evidenceUrls: [],
      },
      {
        id: 'outage',
        kind: XEventKind.INCIDENT,
        date: '2026-03-10',
        title: 'Gravações falharam',
        evidenceUrls: [postUrl(1), REPRESENTATIVE_URL, UNKNOWN_URL],
      },
    ],
    ...overrides,
  })

function monthsOf(company: string) {
  const group = screen.getByRole('group', { name: `Menções por mês: ${company}` })
  return within(group)
    .getAllByRole('listitem')
    .map((item) => item.textContent)
}

describe('X moments', () => {
  it('lists the moments of every company by date, warning that a problem is only a report', () => {
    const fathom = TLDV({
      name: 'Fathom',
      events: [
        {
          id: 'campaign',
          kind: XEventKind.CAMPAIGN,
          date: '2026-06-01',
          title: 'Campanha de verão',
          evidenceUrls: [],
        },
      ],
    })

    renderXChapter(<XMomentsChapter />, buildRound({ competitors: [TLDV(), fathom] }))

    const timeline = screen.getByRole('list', { name: 'Linha do tempo' })
    const summaries = [...timeline.querySelectorAll('summary')].map((item) => item.textContent)

    expect(summaries).toEqual([
      `10/03/2026 · ${NAME} · ProblemaGravações falharamRelato de quem publicou, não fato confirmado.`,
      '01/06/2026 · Fathom · CampanhaCampanha de verão',
      `01/10/2026 · ${NAME} · LançamentoLançou o agente`,
    ])
  })

  it('opens a moment on its posts, people and mentions without ever showing who mentioned', async () => {
    const { container } = renderXChapter(
      <XMomentsBlocks competitors={[TLDV()]} />,
      buildRound(),
    )

    await userEvent.click(screen.getByText('Gravações falharam'))

    const posts = within(screen.getByRole('list', { name: 'Posts' }))
    expect(posts.getByText('Post numero 1')).toBeInTheDocument()
    expect(posts.getByText('texto cortado')).toBeInTheDocument()
    expect(posts.getByText('≈ 1 mil')).toBeInTheDocument()
    expect(posts.getByText(/Raph \(@raph\)/)).toBeInTheDocument()
    const mentions = within(screen.getByRole('list', { name: 'Menções' }))
    expect(mentions.getByText('O tl;dv saiu do ar hoje')).toBeInTheDocument()
    expect(mentions.getByText('≈ 12 mil')).toBeInTheDocument()
    expect(container.querySelector(`a[href="${UNKNOWN_URL}"]`)).toHaveTextContent('Abrir no X')
    expect(container).not.toHaveTextContent(/maria/i)
  })

  it('shows the thirteen months of the period, with zero where nothing was found', () => {
    renderXChapter(
      <XMomentsChapter />,
      buildRound({ competitors: [TLDV()] }),
      monthIndicators(MONTH_COUNTS),
    )

    const months = monthsOf(NAME)

    expect(months).toEqual([
      '12/20250',
      '01/20263',
      '02/20260',
      '03/20264',
      '04/20263',
      '05/20260',
      '06/20264',
      '07/20262',
      '08/20265',
      '09/20263',
      '10/20264',
      '11/20262',
      '12/20266',
    ])
    expect(months.reduce((total, text) => total + Number(text?.slice(7)), 0)).toBe(36)
  })

  it('does not turn into zero the months of mentions that were not read', () => {
    const competitor = TLDV({
      stages: buildStages(XStageStatus.DONE, { [XStage.MENTIONS]: XStageStatus.INTERRUPTED }),
    })

    renderXChapter(
      <XMomentsChapter />,
      buildRound({ competitors: [competitor] }),
      monthIndicators({ '2026-03': null }),
    )

    const group = screen.getByRole('group', { name: `Menções por mês: ${NAME}` })
    expect(group).toHaveTextContent('A leitura parou antes do fim')
    expect(within(group).queryAllByRole('listitem')).toEqual([])
  })

  it('says the reading has a ceiling, naming the company whose search hit it', () => {
    const competitor = TLDV({
      mentionSearches: [{ reachedLimit: true }] as XCompetitor['mentionSearches'],
    })

    renderXChapter(<XMomentsChapter />, buildRound({ competitors: [competitor] }))

    expect(screen.getByText(/A leitura tem teto/)).toBeInTheDocument()
    expect(
      screen.getByText(`Em ${NAME}, a busca tinha mais resultado do que foi lido.`),
    ).toBeInTheDocument()
  })

  it('names in one line every company whose search hit the ceiling', () => {
    const competitors = [NAME, 'Fathom', 'Fireflies'].map((name) =>
      TLDV({ name, mentionSearches: [{ reachedLimit: true }] as XCompetitor['mentionSearches'] }),
    )

    renderXChapter(<XMomentsChapter />, buildRound({ competitors }))

    expect(screen.getAllByText(/mais resultado do que foi lido/)).toHaveLength(1)
    expect(
      screen.getByText(
        `Em ${NAME}, Fathom e Fireflies, as buscas tinham mais resultado do que foi lido.`,
      ),
    ).toBeInTheDocument()
  })

  it.each([
    [XStageStatus.NOT_STARTED, /Ainda não lido\. Vai mostrar acontecimentos/],
    [XStageStatus.INTERRUPTED, /Leitura interrompida\. Vai mostrar acontecimentos/],
    [XStageStatus.DONE, /Procuramos e não achamos acontecimentos/],
  ])('keeps the monthly bars without moments, with reputation %s', (status, text) => {
    const competitor = TLDV({
      events: [],
      stages: buildStages(XStageStatus.DONE, { [XStage.REPUTATION]: status }),
    })

    renderXChapter(<XMomentsChapter />, buildRound({ competitors: [competitor] }))

    expect(screen.getByText(text)).toBeInTheDocument()
    expect(monthsOf(NAME)).toHaveLength(13)
  })
})
