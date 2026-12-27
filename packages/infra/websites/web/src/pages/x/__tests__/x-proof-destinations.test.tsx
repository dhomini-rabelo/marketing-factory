import { screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { XMentionGroup } from '@/api/models/x'
import {
  type XCategoryRequest,
  XEvidenceKind,
  type XEvidence,
  XCertainty,
  XConclusionChapter,
  XSignalDocumentSource,
  XVideoApproach,
} from '@/api/models/x-round-document'
import {
  XBrandResponseStatus,
  XPersonPostAbout,
  XPersonPostSource,
  XSignalKind,
  XSignalOrigin,
  type XRepresentative,
  type XSignal,
} from '@/api/models/x-competitor'
import { type XIndicator, XIndicatorUnit } from '@/api/models/x-indicators'
import { buildFoundCompetitor, buildPost, NAME } from '@/pages/x/__tests__/x-competitor-fixtures'
import {
  buildCreator,
  buildCreatorsDocument,
  buildVideo,
} from '@/pages/x/__tests__/x-creators-fixtures'
import { buildReadingCompany } from '@/pages/x/__tests__/x-mention-reading-setup'
import { buildIndicators, renderXRounds } from '@/pages/x/__tests__/x-render-page'
import {
  HEADLINE_CONCLUSION,
  buildIndicator,
  buildRound,
  buildSynthesis,
} from '@/pages/x/__tests__/x-util-fixtures'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

const OTHER_COMPANY = 'Fathom'
const OFFICIAL_URL = 'https://x.com/fathom/status/21'
const PERSON_URL = 'https://x.com/bia/status/31'
const OFF_TOPIC_URL = 'https://x.com/bia/status/32'
const CATEGORY_URL = 'https://x.com/alguem/status/41'
const VIDEO_URL = 'https://x.com/ana/status/51'
const MENTION_URL = 'https://x.com/tldv/status/100'

const keyOf = (path: string) => buildXCompetitorKey(OTHER_COMPANY, path)

function buildPersonPost(url: string, text: string, about: XPersonPostAbout) {
  return {
    ...buildPost(31, { url, text }),
    source: XPersonPostSource.RECENT,
    about,
    textTruncated: false,
    opened: null,
    repliesRead: null,
    whyItWorked: null,
    isThread: null,
  }
}

function buildSignal(id: string, origin: XSignalOrigin, sourceUrl: string): XSignal {
  return {
    id,
    origin,
    kind: XSignalKind.COMPLAINT,
    topic: 'Preço',
    quote: `Frase ${id}`,
    quotePt: null,
    language: 'en',
    date: '2026-11-11',
    sourceUrl,
    brandReplied: true,
    itemUrl: null,
  }
}

const person = {
  handle: 'bia',
  name: 'Bia',
  url: 'https://x.com/bia',
  followers: 500,
  followersApproximate: false,
  posts: [
    buildPersonPost(PERSON_URL, 'Post da Bia sobre o produto', XPersonPostAbout.COMPANY),
    buildPersonPost(OFF_TOPIC_URL, 'Post da Bia sobre o fim de semana', XPersonPostAbout.OTHER),
  ],
} as unknown as XRepresentative

const selected = buildReadingCompany(NAME, 200, [[XMentionGroup.COMPLAINTS]])

const other = buildReadingCompany(
  OTHER_COMPANY,
  100,
  [
    [
      XMentionGroup.COMPLAINTS,
      { brandResponse: { status: XBrandResponseStatus.REPLIED } as never },
    ],
  ],
  {
    posts: [buildPost(21, { url: OFFICIAL_URL, text: 'Post oficial da Fathom' })],
    representatives: [person],
    signals: [
      buildSignal('mencao', XSignalOrigin.MENTION, MENTION_URL),
      buildSignal('pessoa', XSignalOrigin.REPLY, PERSON_URL),
      buildSignal('fora', XSignalOrigin.REPLY, OFF_TOPIC_URL),
      buildSignal('oficial', XSignalOrigin.REPLY, OFFICIAL_URL),
    ],
  },
)

const category = {
  collectedAt: '2026-12-20T10:00:00.000Z',
  status: 'complete',
  searches: [],
  signals: [],
  posts: [],
  terms: [],
  requests: [
    {
      url: CATEGORY_URL,
      publishedAt: '2026-12-10T10:00:00.000Z',
      text: 'Pedido da categoria',
      textPt: null,
      language: 'pt',
      need: 'Ata em português',
      metrics: { views: 1, likes: 1, replies: 0, reposts: 0, bookmarks: 0 },
      metricsApproximate: false,
    } as XCategoryRequest,
  ],
  limits: { postsSeen: 1, notes: null, missing: [] },
}

const creators = buildCreatorsDocument({
  limits: { postsSeen: 1, notes: null, missing: [] },
  creators: [
    buildCreator({
      videos: [
        buildVideo({
          url: VIDEO_URL,
          text: 'Video do criador',
          approach: XVideoApproach.REVIEW,
        }),
      ],
    }),
  ],
})

function count(key: string, value: number | null = 3): XIndicator {
  return buildIndicator({ key, value, unit: XIndicatorUnit.COUNT })
}

const indicators = [
  count(keyOf('followers')),
  count(keyOf('postsPerWeek')),
  count(keyOf('medianViews')),
  count(keyOf('group/opening/demo/posts')),
  count(keyOf('group/opening/demo/yield')),
  count(keyOf('year/opening/demo/quarters')),
  count(keyOf('year/topInteractions')),
  count(keyOf('signals/replyRate')),
  count(keyOf('people/active')),
  count(keyOf('people/bia/medianViews')),
  count(keyOf('people/bia/versusBrand/views')),
  count(keyOf('people/bia/about/company'), 1),
  count(keyOf('mentions/group/complaints'), 1),
  count(keyOf('mentions/replyRate/complaints'), 100),
  count(keyOf('mentions/stance/neutral')),
  count('all/group/opening/demo/posts'),
  count('all/group/opening/demo/yield'),
  count('all/group/opening/demo/medianInteractions'),
  count('all/signals/kind/complaint/replyRate'),
  count('creators/approach/review/videos', 1),
  count('baseline/opening/demo/yield'),
  count('creators/signals/topic/Pre%C3%A7o/count', 0),
]

const post = (url: string): XEvidence => ({ kind: XEvidenceKind.POST, url })

const signal = (id: string): XEvidence => ({
  kind: XEvidenceKind.SIGNAL,
  source: XSignalDocumentSource.COMPETITOR,
  competitor: OTHER_COMPANY,
  id,
})

const indicator = (key: string): XEvidence => ({
  kind: XEvidenceKind.INDICATOR,
  key,
})

async function openProof(evidence: XEvidence) {
  const synthesis = buildSynthesis({
    conclusions: [
      HEADLINE_CONCLUSION,
      {
        title: 'Conclusão com prova',
        support: 'Apoio',
        chapter: XConclusionChapter.POSTS,
        certainty: XCertainty.MEDIUM,
        certaintyReason: 'Amostra pequena',
        limit: 'Limite',
        evidence: [evidence],
      },
    ],
  })
  const round = buildRound({
    competitors: [buildFoundCompetitor(selected.competitor), other.competitor],
    creators,
    category: category as never,
    synthesis,
  })
  const view = renderXRounds([round], {
    indicators: buildIndicators({
      indicators,
      mentions: [...selected.groups, ...other.groups],
    }),
  })
  const card = within(await screen.findByRole('article', { name: 'Conclusão com prova' }))
  await view.user.click(card.getByRole('button', { name: '1 prova' }))

  return {
    ...view,
    proofs: within(card.getByRole('list', { name: 'Provas' })),
  }
}

async function followProof(evidence: XEvidence, chapterName: string) {
  const view = await openProof(evidence)
  await view.user.click(await view.proofs.findByRole('button'))
  const [chapter] = screen.getAllByRole('region', { name: chapterName })
  const focused = document.activeElement as HTMLElement

  expect(chapter).toContainElement(focused)

  return { ...view, chapter, focused }
}

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn()
})

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
})

describe('X proofs: where each one takes the reader', () => {
  it.each([
    ['menção', post(MENTION_URL), 'O que falam', 'Mencao 100.'],
    ['sinal de menção', signal('mencao'), 'O que falam', 'Mencao 100.'],
    ['post de pessoa', post(PERSON_URL), 'Pessoas', 'Post da Bia sobre o produto'],
    ['sinal de resposta a pessoa', signal('pessoa'), 'Pessoas', 'Post da Bia sobre o produto'],
    ['pedido da categoria', post(CATEGORY_URL), 'Categoria', 'Pedido da categoria'],
    ['vídeo de criador', post(VIDEO_URL), 'Criadores', 'Video do criador'],
  ])('takes a proof of %s to its item', async (_case, evidence, chapterName, text) => {
    const { focused } = await followProof(evidence, chapterName)

    expect(focused).toHaveTextContent(text)
  })

  it.each([
    ['post oficial', post(OFFICIAL_URL)],
    ['sinal de resposta a post oficial', signal('oficial')],
  ])('takes a proof of %s to all the posts of its company', async (_case, evidence) => {
    const { chapter, focused } = await followProof(evidence, 'Empresas')

    expect(within(chapter).getByRole('region', { name: OTHER_COMPANY })).toContainElement(focused)
    expect(focused).toHaveTextContent('Post oficial da Fathom')
  })

  it.each([
    ['followers', 'Empresas'],
    ['postsPerWeek', 'Empresas'],
    ['medianViews', 'Empresas'],
    ['group/opening/demo/yield', 'Empresas'],
    ['year/opening/demo/quarters', 'Empresas'],
    ['signals/replyRate', 'O que publicam'],
    ['people/bia/medianViews', 'Pessoas'],
    ['people/bia/versusBrand/views', 'Pessoas'],
    ['people/bia/about/company', 'Pessoas'],
    ['mentions/group/complaints', 'O que falam'],
    ['mentions/replyRate/complaints', 'O que falam'],
  ])('takes the number %s of a company to its place', async (path, chapterName) => {
    const { focused } = await followProof(indicator(keyOf(path)), chapterName)

    expect(
      focused.closest('[data-indicator]') ?? focused.querySelector('[data-indicator]'),
    ).toHaveAttribute('data-indicator', keyOf(path))
  })

  it.each([
    ['all/group/opening/demo/yield', 'O que publicam'],
    ['creators/approach/review/videos', 'Criadores'],
  ])('takes the number %s to its place', async (key, chapterName) => {
    const { focused } = await followProof(indicator(key), chapterName)

    expect(
      focused.closest('[data-indicator]') ?? focused.querySelector('[data-indicator]'),
    ).toHaveAttribute('data-indicator', key)
  })

  it.each([
    ['post de pessoa sobre outro assunto', post(OFF_TOPIC_URL)],
    ['sinal de resposta a post sobre outro assunto', signal('fora')],
    ['baseline', indicator('baseline/opening/demo/yield')],
    ['contagem de assunto zerada', indicator('creators/signals/topic/Pre%C3%A7o/count')],
    ['pessoas ativas', indicator(keyOf('people/active'))],
    ['postura das menções', indicator(keyOf('mentions/stance/neutral'))],
    ['maior interação do ano', indicator(keyOf('year/topInteractions'))],
    ['mediana do grupo somado', indicator('all/group/opening/demo/medianInteractions')],
    ['resposta da marca somada', indicator('all/signals/kind/complaint/replyRate')],
  ])('shows the proof of %s as text without a button', async (_case, evidence) => {
    const { proofs } = await openProof(evidence)

    expect(await proofs.findByRole('listitem')).not.toBeEmptyDOMElement()
    expect(proofs.queryByRole('button')).not.toBeInTheDocument()
  })

  it('clears the company filter that would hide the reply rate of the proof', async () => {
    const view = await openProof(indicator(keyOf('mentions/replyRate/complaints')))
    const chapter = within(screen.getByRole('region', { name: 'O que falam' }))
    const filter = chapter.getByRole('combobox', { name: 'Empresa' })
    await view.user.selectOptions(filter, NAME)

    await view.user.click(view.proofs.getByRole('button'))

    expect(filter).toHaveValue('')
    expect(document.activeElement).toHaveAttribute(
      'data-indicator',
      keyOf('mentions/replyRate/complaints'),
    )
  })
})
