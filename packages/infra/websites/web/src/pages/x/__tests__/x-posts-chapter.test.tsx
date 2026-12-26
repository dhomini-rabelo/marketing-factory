import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import {
  XCoverageStatus,
  XLinkDestination,
  XLinkPlacement,
  XPostSource,
  XProfileStatus,
  type XRepresentative,
  type XSignal,
  XSignalKind,
  XSignalOrigin,
} from '@/api/models/x-competitor'
import { XIndicatorUnit, type XIndicator } from '@/api/models/x-indicators'
import {
  buildCoverage,
  buildFoundCompetitor,
  buildPost,
  NAME,
  postUrl,
} from '@/pages/x/__tests__/x-competitor-fixtures'
import { renderXChapter } from '@/pages/x/__tests__/x-render-chapter'
import { buildIndicators, renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildRound, buildStages } from '@/pages/x/__tests__/x-util-fixtures'
import { XAudienceSection } from '@/pages/x/components/competitor/audience/x-audience-section'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

const COVERAGE = [
  buildCoverage(1),
  buildCoverage(2, XCoverageStatus.CONFIRMED_EMPTY),
  buildCoverage(3, XCoverageStatus.CONFIRMED_EMPTY),
  buildCoverage(4, XCoverageStatus.CONFIRMED_EMPTY),
]

function buildReply(id: number, origin = XSignalOrigin.REPLY): XSignal {
  return {
    id: String(id),
    topic: 'Recursos',
    kind: XSignalKind.QUESTION,
    origin,
    quote: `Frase ${id}`,
    quotePt: null,
    language: 'en',
    date: '2026-05-11',
    sourceUrl: postUrl(2),
    brandReplied: null,
    itemUrl: null,
  }
}

const stopped = buildFoundCompetitor({
  coverage: COVERAGE,
  posts: [
    buildPost(1, {
      publishedAt: '2022-06-16T12:00:00.000Z',
      source: XPostSource.PINNED,
      isPinned: true,
      opened: false,
      text: 'Fixado antigo',
    }),
    buildPost(2, { publishedAt: '2026-03-02T12:00:00.000Z' }),
    buildPost(3, { publishedAt: '2026-01-16T12:00:00.000Z' }),
  ],
  signals: [
    buildReply(1),
    buildReply(2),
    buildReply(3),
    buildReply(4, XSignalOrigin.MENTION),
    buildReply(5, XSignalOrigin.MENTION),
  ],
})

async function renderPosts(competitor: XCompetitor) {
  renderXRounds([buildRound({ competitors: [competitor] })])
  await screen.findByRole('region', { name: 'O que prometem' })

  return (name: string) => within(screen.getByRole('region', { name }))
}

describe('X chapter: what they publish', () => {
  it('says a stopped account has no base to tell what works and hides that block', async () => {
    const part = await renderPosts(stopped)

    expect(
      part('Ritmo no ano').getByText(
        '@tldv publicou 2 vezes em 12 meses. Não há base para dizer o que rende.',
      ),
    ).toBeVisible()
    expect(screen.queryByRole('region', { name: 'O que rende' })).not.toBeInTheDocument()
    expect(part('Melhores posts por dentro').getByText('Fixado antigo')).toBeVisible()
  })

  it('counts only the replies, from the saved signals', async () => {
    const part = await renderPosts(stopped)

    expect(part('O que o público respondeu').getByText(/Total de respostas: 3/)).toBeVisible()
  })

  it('leaves out the reply to a person and ignores the count that adds mentions', () => {
    const competitor = buildFoundCompetitor({
      representatives: [{ posts: [{ url: postUrl(7) }] } as XRepresentative],
      signals: [buildReply(1), buildReply(2), { ...buildReply(3), sourceUrl: postUrl(7) }],
    })
    const sum: XIndicator = {
      key: buildXCompetitorKey(NAME, 'signals/topic/Recursos/count'),
      value: 9,
      unit: XIndicatorUnit.COUNT,
      sample: 9,
      note: null,
      previous: null,
    }
    renderXChapter(
      <XAudienceSection competitor={competitor} />,
      buildRound({ competitors: [competitor] }),
      buildIndicators({ indicators: [sum] }),
    )
    const topic = within(screen.getByRole('list', { name: 'Assuntos' }))

    expect(topic.getByRole('list', { name: 'Frases sobre Recursos' }).children).toHaveLength(2)
    expect(screen.getByText(/Total de respostas: 2/)).toBeVisible()
    expect(screen.queryByText('Frase 3')).not.toBeInTheDocument()
    expect(screen.queryByText('9')).not.toBeInTheDocument()
  })

  it('takes a proof to its row in all posts, opened and focused', async () => {
    const post = buildPost(2, { text: 'Resumo em um clique', opened: false })
    const competitor = buildFoundCompetitor({
      posts: [post],
      positioning: {
        promise: { text: 'Resumo pronto', evidenceUrls: [post.url] },
        audience: null,
        proof: null,
        difference: null,
      },
    })
    renderXRounds([buildRound({ competitors: [competitor] })])
    const promises = within(await screen.findByRole('region', { name: 'O que prometem' }))

    expect(screen.queryByRole('region', { name: 'Todos os posts' })).not.toBeInTheDocument()

    await userEvent.click(promises.getByText('Resumo pronto'))
    await userEvent.click(promises.getByRole('button', { name: /Resumo em um clique/ }))

    const allPosts = screen.getByRole('region', { name: 'Todos os posts' })
    const focused = document.activeElement as HTMLElement

    expect(allPosts).toContainElement(focused)
    expect(focused).toHaveTextContent('Resumo em um clique')
    expect(focused).toHaveAttribute('open')
  })

  it('says the account replies were not told apart yet', async () => {
    const part = await renderPosts(stopped)

    expect(
      part('Respostas da conta').getByText('Respostas da conta ainda não separadas.'),
    ).toBeVisible()
  })

  it('does not call an account stopped while the year was not read', async () => {
    const competitor = buildFoundCompetitor({
      coverage: COVERAGE,
      stages: buildStages(XStageStatus.DONE, { [XStage.BEST]: XStageStatus.INTERRUPTED }),
    })
    const part = await renderPosts(competitor)

    expect(part('O que rende')).toBeDefined()
    expect(screen.queryByText(/Não há base para dizer/)).not.toBeInTheDocument()
  })

  it('shows where the links send and pairs each reply with the post it answers', async () => {
    const competitor = buildFoundCompetitor({
      posts: [
        buildPost(1, {
          isReply: true,
          text: 'Sim, temos',
          replyTo: {
            url: 'https://x.com/ana/status/9',
            text: 'Tem plano grátis?',
            textPt: null,
            publishedAt: null,
          },
          links: [
            {
              url: 'https://tldv.io/pricing',
              destination: XLinkDestination.PRICING,
              placement: XLinkPlacement.FIRST_REPLY,
              offer: 'Plano grátis',
            },
          ],
        }),
        buildPost(2, { isReply: false }),
      ],
    })
    const part = await renderPosts(competitor)
    const destinations = part('Para onde mandam')
    const replies = part('Respostas da conta')

    expect(destinations.getByRole('cell', { name: 'Plano grátis' })).toBeVisible()
    expect(destinations.getByText('Posts sem link: 1 de 2')).toBeVisible()
    expect(replies.getByText('Tem plano grátis?')).toBeVisible()
    expect(replies.getByText('Sim, temos')).toBeVisible()
    expect(replies.getByRole('link', { name: 'Como a empresa responde' })).toHaveAttribute(
      'href',
      '#x-o-que-falam',
    )
  })

  it('says when a company has no official account', async () => {
    const competitor = buildFoundCompetitor({
      profile: { ...stopped.profile, status: XProfileStatus.NOT_FOUND },
    })
    const part = await renderPosts(competitor)

    expect(part('O que prometem').getByText('Não achamos conta oficial no X.')).toBeVisible()
    expect(screen.queryByRole('region', { name: 'Ritmo no ano' })).not.toBeInTheDocument()
  })
})
