import { describe, expect, it } from 'vitest'
import {
  makeXMetrics,
  makeXPost,
  makeXReadDocument,
} from '@domain/competitor-analysis/application/__tests__/factories/x-post'
import {
  makeXCategoryDocument,
  makeXCompetitorData,
  makeXCreatorsDocument,
  makeXRoundDocument,
  makeXSignal,
} from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import {
  XIndicators,
  buildXIndicators,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/build-x-indicators'
import {
  XCompetitorDocument,
  XLinkDestination,
  XLinkPlacement,
  XMentionStance,
  XOpening,
  XPost,
  XPostSource,
  XSignalKind,
  XSignalOrigin,
  XStageStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import {
  XCreator,
  XCreatorVideo,
  XRoundDocumentKind,
  XVideoApproach,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

function metrics(likes: number, views: number | null = null, bookmarks: number | null = null) {
  return makeXMetrics({ likes, views, bookmarks })
}

const posts = {
  first: makeXPost(1, {
    publishedAt: '2026-12-10',
    opening: XOpening.QUESTION,
    metrics: metrics(40, 1000, 4),
  }),
  second: makeXPost(2, {
    publishedAt: '2026-11-10',
    opening: XOpening.DEMO,
    metrics: metrics(60, 3000, 10),
  }),
  third: makeXPost(3, {
    publishedAt: '2026-10-10',
    opening: XOpening.QUESTION,
    metrics: metrics(100),
  }),
  tooNew: makeXPost(4, {
    publishedAt: '2026-12-23',
    opening: XOpening.NUMBER,
    metrics: metrics(500),
  }),
  fiveMonthsOld: makeXPost(5, {
    publishedAt: '2026-07-20',
    source: XPostSource.SEARCH,
    opening: XOpening.DEMO,
    metrics: metrics(1000, 50000),
  }),
  repost: makeXPost(6, { isRepost: true, metrics: metrics(9999) }),
}

function competitor(name: string, overrides: Partial<XCompetitorDocument> = {}) {
  return makeXCompetitorData({ name, data: makeXReadDocument(overrides) })
}

function build(
  competitors: ReturnType<typeof competitor>[],
  rest: Partial<Parameters<typeof buildXIndicators>[0]> = {},
) {
  return buildXIndicators({
    expectedCompetitors: competitors.map(({ props }) => ({
      name: props.name,
      normalizedName: props.normalizedName,
    })),
    competitors,
    documents: [],
    ...rest,
  })
}

function find(result: XIndicators, key: string) {
  return result.indicators.find((indicator) => indicator.key === key)
}

function findPost(result: XIndicators, post: XPost) {
  return result.posts.find((item) => item.url === post.url)
}

describe('buildXIndicators', () => {
  const account = 'competitor/tl%3Bdv'
  const result = build([competitor('tl;dv', { posts: Object.values(posts) })])

  it('takes the medians from the recent posts that are at least 7 days old', () => {
    expect(find(result, `${account}/medianInteractions`)).toMatchObject({
      value: 60,
      sample: 3,
      note: null,
      previous: null,
    })
    expect(find(result, `${account}/medianViews`)).toMatchObject({
      value: 2000,
      sample: 2,
      note: 'few_posts',
    })
    expect(find(result, `${account}/medianBookmarks`)).toMatchObject({ value: 7, sample: 2 })
    expect(find(result, `${account}/postsPerWeek`)).toMatchObject({
      value: 28 / 90,
      unit: 'per_week',
      sample: 4,
    })
  })

  it('ranks a strong post from 5 months ago in its quarter without moving the recent median', () => {
    expect(findPost(result, posts.fiveMonthsOld)).toEqual({
      competitor: 'tl;dv',
      url: posts.fiveMonthsOld.url,
      interactions: 1000,
      multiple: 1000 / 60,
      quarter: 3,
      quarterRank: 1,
      ageDays: 159,
      interactionsPerThousandViews: 20,
      amongStrongest: true,
    })
    expect(find(result, `${account}/medianInteractions`)?.value).toBe(60)
    expect(find(result, `${account}/year/topInteractions`)).toMatchObject({
      value: 1000,
      sample: 5,
    })
    expect(find(result, `${account}/year/opening/demo/quarters`)).toMatchObject({
      value: 2,
      sample: 2,
      note: null,
    })
    expect(find(result, `${account}/year/opening/question/quarters`)?.value).toBe(1)
  })

  it('leaves reposts and posts too new out of the multiple and ranking', () => {
    expect(findPost(result, posts.tooNew)).toMatchObject({
      multiple: null,
      quarter: 4,
      quarterRank: 1,
      ageDays: 3,
    })
    expect(findPost(result, posts.repost)).toMatchObject({
      multiple: null,
      quarterRank: null,
      amongStrongest: false,
    })
  })

  it('measures each group against the account and keeps values only seen among the strongest', () => {
    const question = `${account}/group/opening/question`

    expect(find(result, `${question}/posts`)).toMatchObject({ value: 2, sample: 3, note: null })
    expect(find(result, `${question}/share`)).toMatchObject({
      value: 200 / 3,
      note: 'small_base',
    })
    expect(find(result, `${question}/medianInteractions`)?.value).toBe(70)
    expect(find(result, `${question}/yield`)).toMatchObject({
      value: 70 / 60,
      unit: 'ratio',
      sample: 2,
      note: 'few_posts',
    })
    expect(find(result, `${question}/bookmarks`)).toMatchObject({ value: 4, sample: 1 })
    expect(find(result, `${question}/bestPresence`)).toMatchObject({ value: 40, sample: 5 })
    expect(find(result, `${account}/group/opening/number/posts`)?.value).toBe(0)
    expect(find(result, `${account}/group/opening/number/medianInteractions`)).toMatchObject({
      value: null,
      note: 'not_calculated',
    })
    expect(find(result, 'all/group/opening/question/yield')).toMatchObject({
      value: (40 / 60 + 100 / 60) / 2,
      sample: 2,
    })
  })

  it('keeps the 12 strongest, breaking ties by newest and then smallest status number', () => {
    const tied = Array.from({ length: 19 }, (_, index) => makeXPost(index + 1))
    const newest = makeXPost(99, { publishedAt: '2026-12-02' })

    const ranked = build([competitor('Acme', { posts: [...tied, newest] })])

    expect(findPost(ranked, newest)?.quarterRank).toBe(1)
    expect(findPost(ranked, tied[0])?.quarterRank).toBe(2)
    expect(ranked.posts.filter((post) => post.amongStrongest)).toHaveLength(12)
    expect(findPost(ranked, tied[18])?.amongStrongest).toBe(false)
  })

  it('tells apart what was not shown from what cannot be calculated', () => {
    const hidden = makeXPost(1, { metrics: makeXMetrics({ likes: null }) })
    const unread = competitor('Acme', { posts: [hidden] })
    unread.props.data.recent.isContinuous = false

    const empty = build([unread])

    expect(find(empty, 'competitor/Acme/medianInteractions')?.note).toBe('not_shown')
    expect(find(empty, 'competitor/Acme/medianViews')?.note).toBe('not_shown')
    expect(find(empty, 'competitor/Acme/postsPerWeek')).toMatchObject({
      value: null,
      note: 'not_calculated',
    })
  })

  it('counts days from the oldest post read when the reading was cut short', () => {
    const cut = competitor('Acme', { posts: [posts.first, posts.third] })
    cut.props.data.recent.reachedLimit = true
    cut.props.data.recent.oldestPostRead = '2026-12-13'

    expect(find(build([cut]), 'competitor/Acme/postsPerWeek')?.value).toBe(1)
  })

  it('groups destinations by the links in the post and counts where the link was placed', () => {
    const link = (placement: XLinkPlacement, destination: XLinkDestination | null) => ({
      url: 'acme.com',
      placement,
      destination,
      offer: null,
    })
    const linked = [
      makeXPost(1, { links: [link(XLinkPlacement.POST, XLinkDestination.GUIDE)] }),
      makeXPost(2, {
        opened: true,
        links: [link(XLinkPlacement.FIRST_REPLY, XLinkDestination.TRIAL)],
      }),
      makeXPost(3, { links: [link(XLinkPlacement.POST, null)] }),
    ]

    const grouped = build([competitor('Acme', { posts: linked })])
    const prefix = 'competitor/Acme/group'

    expect(find(grouped, `${prefix}/destination/guide/share`)).toMatchObject({
      value: 50,
      sample: 2,
    })
    expect(find(grouped, `${prefix}/destination/none/posts`)?.value).toBe(1)
    expect(find(grouped, `${prefix}/destination/trial/posts`)).toBeUndefined()
    expect(find(grouped, `${prefix}/placement/first_reply/posts`)).toMatchObject({
      value: 1,
      sample: 1,
    })
  })

  it('counts signals, reply rate and mention stances', () => {
    const signal = (topic: string, brandReplied: boolean | null, origin = XSignalOrigin.REPLY) =>
      makeXSignal({ topic, brandReplied, origin, kind: XSignalKind.QUESTION })
    const signals = [
      signal('Privacy', true),
      signal(' privacy', false),
      signal('Price', null, XSignalOrigin.MENTION),
    ]
    const mention = {
      url: 'https://x.com/i/status/9',
      publishedAt: '2026-12-01',
      text: 'Good',
      textPt: null,
      language: 'en',
      stance: XMentionStance.PRAISE,
      rivals: [],
      metrics: makeXMetrics(),
      metricsApproximate: false,
      speaker: null,
      switch: null,
      brandResponse: null,
      eventId: null,
    }

    const counted = build([competitor('Acme', { signals, mentions: [mention] })])
    const prefix = 'competitor/Acme'

    expect(find(counted, `${prefix}/signals/topic/Privacy/count`)).toMatchObject({
      value: 2,
      sample: 3,
      note: null,
    })
    expect(find(counted, 'all/signals/topic/Privacy/share')?.value).toBe(200 / 3)
    expect(find(counted, `${prefix}/signals/kind/praise/count`)?.value).toBe(0)
    expect(find(counted, `${prefix}/signals/replyRate`)).toMatchObject({ value: 50, sample: 2 })
    expect(find(counted, `${prefix}/signals/replyRate/Price`)).toMatchObject({
      value: null,
      sample: 0,
      note: 'not_calculated',
    })
    expect(find(counted, `${prefix}/mentions/stance/praise`)?.value).toBe(1)
    expect(find(counted, `${prefix}/mentions/stance/neutral`)?.value).toBe(0)
  })

  it('takes the baseline from the two accounts with fewer followers', () => {
    const sized = (name: string, followers: number, likes: number) => {
      const data = competitor(name, {
        posts: [1, 2, 3].map((number) => makeXPost(number, { metrics: metrics(likes) })),
      })
      data.props.data.profile.followers = followers

      return data
    }

    const baseline = build([sized('Big', 900, 500), sized('Small', 10, 30), sized('Mid', 50, 20)])

    expect(find(baseline, 'baseline/medianInteractions/low')).toMatchObject({
      value: 20,
      sample: 2,
    })
    expect(find(baseline, 'baseline/medianInteractions/high')?.value).toBe(30)
    expect(find(baseline, 'baseline/medianViews/low')).toMatchObject({
      value: null,
      note: 'not_calculated',
    })
  })

  it('leaves videos published in the last 7 days out of the creator medians', () => {
    const video = (publishedAt: string, views: number) =>
      ({
        publishedAt,
        approach: XVideoApproach.TUTORIAL,
        metrics: makeXMetrics({ views, bookmarks: views / 100 }),
      }) as XCreatorVideo
    const creator = { videos: [video('2026-11-01', 1000), video('2026-12-25', 9000)] } as XCreator
    const creators = makeXRoundDocument({
      kind: XRoundDocumentKind.CREATORS,
      data: makeXCreatorsDocument({ creators: [creator] }),
    })

    const measured = build([], { documents: [creators] })
    const prefix = 'creators/approach/tutorial'

    expect(find(measured, `${prefix}/videos`)).toMatchObject({ value: 2, sample: 2, note: null })
    expect(find(measured, `${prefix}/views`)).toMatchObject({ value: 1000, sample: 1 })
    expect(find(measured, `${prefix}/bookmarksPerThousandViews`)?.value).toBe(10)
    expect(find(measured, 'baseline/medianViews/low')).toBeUndefined()
  })

  it('returns nothing for a round without documents', () => {
    expect(build([])).toEqual({ indicators: [], posts: [], mentions: [] })
  })

  describe('compared with a previous round', () => {
    const current = competitor('Acme', {
      posts: [posts.first, posts.second, posts.third],
      signals: [makeXSignal({ topic: 'Privacy' })],
    })
    const before = competitor('Acme', {
      posts: [makeXPost(1, { opening: XOpening.OPINION, metrics: metrics(8) })],
    })

    it('fills previous, keeping vanished groups at zero and never comparing volumes', () => {
      const compared = build([current], {
        previous: { competitors: [before], documents: [] },
      })
      const prefix = 'competitor/Acme'

      expect(find(compared, `${prefix}/medianInteractions`)?.previous).toBe(8)
      expect(find(compared, `${prefix}/group/opening/opinion/posts`)).toMatchObject({
        value: 0,
        previous: 1,
      })
      expect(find(compared, `${prefix}/signals/topic/Privacy/count`)?.previous).toBeNull()
      expect(find(compared, 'all/signals/topic/Privacy/count')?.previous).toBeNull()
      expect(find(compared, 'all/group/opening/opinion/share')?.previous).toBe(100)
    })

    it('does not compare a competitor that was partial in one of the rounds', () => {
      const partial = competitor('Acme', {
        ...before.props.data,
        status: 'partial' as XCompetitorDocument['status'],
      })

      const compared = build([current], {
        previous: { competitors: [partial], documents: [] },
      })

      expect(compared.indicators.every((indicator) => indicator.previous === null)).toBe(true)
    })

    it('keeps the theme comparison when only its letter case changed', () => {
      const themed = (theme: string) =>
        competitor('Acme', {
          themes: [{ name: theme, description: 'Preços e planos' }],
          posts: [makeXPost(1, { theme, metrics: metrics(10) })],
        })

      const compared = build([themed('Preço')], {
        previous: { competitors: [themed('preço')], documents: [] },
      })
      const prefix = 'competitor/Acme'

      expect(find(compared, `${prefix}/year/theme/Pre%C3%A7o/quarters`)?.previous).toBe(1)
      expect(find(compared, `${prefix}/group/theme/Pre%C3%A7o/posts`)?.previous).toBe(1)
    })

    it('does not compare the pooled numbers when the competitors changed', () => {
      const other = competitor('Other', { posts: [posts.first, posts.second, posts.third] })

      const compared = build([current], {
        previous: { competitors: [other], documents: [] },
      })

      expect(find(compared, 'all/group/opening/question/share')?.previous).toBeNull()
      expect(find(compared, 'baseline/medianInteractions/low')?.previous).toBeNull()
    })

    it('compares the category and creator numbers, but not their volumes', () => {
      const signals = [makeXSignal({ topic: 'Privacy' })]
      const video = {
        publishedAt: '2026-11-01',
        approach: XVideoApproach.TUTORIAL,
        metrics: makeXMetrics({ views: 1000 }),
      } as XCreatorVideo
      const documents = [
        makeXRoundDocument({
          kind: XRoundDocumentKind.CATEGORY,
          data: makeXCategoryDocument({ signals }),
        }),
        makeXRoundDocument({
          kind: XRoundDocumentKind.CREATORS,
          data: makeXCreatorsDocument({ signals, creators: [{ videos: [video] } as XCreator] }),
        }),
      ]

      const compared = build([], { documents, previous: { competitors: [], documents } })

      expect(find(compared, 'category/signals/topic/Privacy/share')?.previous).toBe(100)
      expect(find(compared, 'category/signals/topic/Privacy/count')?.previous).toBeNull()
      expect(find(compared, 'creators/signals/topic/Privacy/share')?.previous).toBe(100)
      expect(find(compared, 'creators/approach/tutorial/views')?.previous).toBe(1000)
    })
  })

  it('counts no signals, instead of zero, when neither signal stage was done', () => {
    const skipped = competitor('Skipped', {
      stages: {
        ...makeXReadDocument().stages,
        conversations: XStageStatus.NOT_STARTED,
        mentions: XStageStatus.NOT_STARTED,
      },
    })
    const read = competitor('Read', { signals: [makeXSignal({ topic: 'Privacy' })] })

    const counted = build([skipped, read])

    for (const key of ['topic/Privacy/count', 'kind/question/count']) {
      expect(find(counted, `competitor/Skipped/signals/${key}`)).toMatchObject({
        value: null,
        note: 'not_calculated',
      })
    }

    expect(find(counted, 'all/signals/topic/Privacy/count')?.value).toBe(1)
    expect(find(build([skipped]), 'all/signals/kind/question/count')?.value).toBeNull()
  })

  it('gives no multiple or yield against a median of zero', () => {
    const flat = [1, 2, 3].map((number) => makeXPost(number, { metrics: metrics(0) }))

    const measured = build([competitor('Acme', { posts: flat })])
    const opening = `competitor/Acme/group/opening/${flat[0].opening}`

    expect(find(measured, 'competitor/Acme/medianInteractions')?.value).toBe(0)
    expect(find(measured, `${opening}/yield`)?.value).toBeNull()
    expect(findPost(measured, flat[0])?.multiple).toBeNull()
  })

  it.each([1, 2])('gives no multiple or yield with a base of %i posts', (size) => {
    const few = [posts.first, posts.second].slice(0, size)

    const measured = build([competitor('Acme', { posts: few })])

    expect(find(measured, 'competitor/Acme/group/opening/question/yield')?.value).toBeNull()
    expect(findPost(measured, posts.first)?.multiple).toBeNull()
  })

  it('gives no rate per thousand views to a post nobody saw', () => {
    const unseen = makeXPost(1, { metrics: metrics(40, 0) })

    const measured = build([competitor('Acme', { posts: [unseen] })])

    expect(findPost(measured, unseen)).toMatchObject({
      interactions: 40,
      interactionsPerThousandViews: null,
    })
  })
})
