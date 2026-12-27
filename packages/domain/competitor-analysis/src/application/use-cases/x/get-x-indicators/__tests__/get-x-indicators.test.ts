import { createID } from '@domain/base'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import {
  makeXMention,
  makeXRepresentative,
  makeXRepresentativePost,
} from '@domain/competitor-analysis/application/__tests__/factories/x-competitor'
import {
  makeXMetrics,
  makeXPost,
  makeXReadDocument,
} from '@domain/competitor-analysis/application/__tests__/factories/x-post'
import {
  makeXCompetitorData,
  makeXCompetitorDocument,
  makeXRound,
} from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryXRoundRepository } from '@domain/competitor-analysis/application/__tests__/repositories/x-round'
import { GetXIndicatorsUseCase } from '@domain/competitor-analysis/application/use-cases/x/get-x-indicators/get-x-indicators'
import {
  XBrandResponseStatus,
  XCollectionStatus,
  XCompetitorDocument,
  XMention,
  XPersonPostSource,
  XStage,
  XStageStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import { XRound, XTool } from '@domain/competitor-analysis/enterprise/entities/x-round'

let projectRepository: InMemoryProjectRepository
let xRoundRepository: InMemoryXRoundRepository
let sut: GetXIndicatorsUseCase
const project = makeProject()

beforeEach(() => {
  projectRepository = new InMemoryProjectRepository()
  xRoundRepository = new InMemoryXRoundRepository()
  projectRepository.items.push(project)
  sut = new GetXIndicatorsUseCase({ project: projectRepository, xRound: xRoundRepository })
})

function saveRound(input: {
  startedAt: string
  tool?: XTool
  status?: XCollectionStatus
  followers?: number
}): XRound {
  const round = makeXRound({
    projectId: project.id,
    startedAt: input.startedAt,
    tool: input.tool ?? XTool.GROK_BOT,
    expectedCompetitors: [{ name: 'Acme', normalizedName: 'acme' }],
  })
  const data = makeXCompetitorDocument({ status: input.status ?? XCollectionStatus.COMPLETE })
  data.profile.followers = input.followers ?? 100
  xRoundRepository.rounds.push(round)
  xRoundRepository.competitors.push(
    makeXCompetitorData({ roundId: round.id, name: 'Acme', data }),
  )

  return round
}

function execute(round: XRound) {
  return sut.execute({ projectId: project.id.toString(), roundId: round.id.toString() })
}

async function read(overrides: Partial<XCompetitorDocument>) {
  const round = makeXRound({
    projectId: project.id,
    expectedCompetitors: [{ name: 'Acme', normalizedName: 'acme' }],
  })
  xRoundRepository.rounds.push(round)
  xRoundRepository.competitors.push(
    makeXCompetitorData({
      roundId: round.id,
      name: 'Acme',
      data: makeXReadDocument(overrides),
    }),
  )
  const response = await execute(round)

  return {
    ...response,
    find: (key: string) =>
      response.indicators.find((indicator) => indicator.key === `competitor/Acme/${key}`),
  }
}

function makePosts(count: number, views: number) {
  return Array.from({ length: count }, (_, index) =>
    makeXPost(index + 1, { metrics: makeXMetrics({ views, likes: 10 }) }),
  )
}

function makePersonPosts(count: number, views: number) {
  return Array.from({ length: count }, (_, index) =>
    makeXRepresentativePost({
      url: `https://x.com/ana/status/${index + 500}`,
      metrics: makeXMetrics({ views, likes: 30 }),
    }),
  )
}

function makeAnsweredMentions(replied: number, unanswered: number, unchecked: number) {
  const statuses = [
    ...Array<XBrandResponseStatus>(replied).fill(XBrandResponseStatus.REPLIED),
    ...Array<XBrandResponseStatus>(unanswered).fill(XBrandResponseStatus.NONE_PUBLIC),
    ...Array<XBrandResponseStatus>(unchecked).fill(XBrandResponseStatus.NOT_CHECKED),
  ]

  return statuses.map((status, index): XMention => {
    const mention = makeXMention({ url: `https://x.com/i/status/${index + 1}` })

    return { ...mention, brandResponse: { ...mention.brandResponse!, status } }
  })
}

describe('GetXIndicatorsUseCase', () => {
  it('leaves official replies out of the median, the rhythm, the strongest and the year', async () => {
    const counted = [
      makeXPost(1, { metrics: makeXMetrics({ likes: 10 }) }),
      makeXPost(2, { metrics: makeXMetrics({ likes: 20 }), isReply: null }),
    ]
    const reply = makeXPost(3, { metrics: makeXMetrics({ likes: 900 }), isReply: true })

    const { find, posts } = await read({ posts: [...counted, reply] })

    expect(find('medianInteractions')).toMatchObject({ value: 15, sample: 2 })
    expect(find('postsPerWeek')?.sample).toBe(2)
    expect(find('year/topInteractions')).toMatchObject({ value: 20, sample: 2 })
    expect(posts.find((post) => post.url === reply.url)).toMatchObject({
      amongStrongest: false,
      quarterRank: null,
    })
    expect(posts.filter((post) => post.amongStrongest)).toHaveLength(2)
  })

  it('compares a person with the brand only with 8 posts on each side', async () => {
    const compare = async (personPosts: number, officialViews: number) => {
      const { find } = await read({
        posts: makePosts(8, officialViews),
        representatives: [
          makeXRepresentative({ posts: makePersonPosts(personPosts, 300) }),
        ],
      })

      return find('people/ana/versusBrand/views')
    }

    expect(await compare(7, 100)).toMatchObject({ value: null, note: 'few_posts' })
    expect(await compare(8, 100)).toMatchObject({ value: 3, sample: 8, previous: null })
    expect(await compare(8, 0)).toMatchObject({ value: null, note: 'not_calculated' })
  })

  it('counts the people and their subjects only when that stage is done', async () => {
    const searched = makeXRepresentativePost({
      url: 'https://x.com/bia/status/1',
      source: XPersonPostSource.SEARCH,
    })
    const representatives = [
      makeXRepresentative({ posts: makePersonPosts(2, 100) }),
      makeXRepresentative({ handle: 'bia', posts: [searched] }),
    ]
    const stages = makeXReadDocument().stages

    const done = await read({ representatives })
    const interrupted = await read({
      representatives,
      stages: { ...stages, [XStage.PEOPLE]: XStageStatus.INTERRUPTED },
    })

    expect(done.find('people/active')).toMatchObject({ value: 1, sample: 2 })
    expect(done.find('people/ana/about/product')?.value).toBe(2)
    expect(done.find('people/ana/about/company')?.value).toBe(0)
    expect(done.find('people/ana/medianInteractions')).toMatchObject({
      value: 30,
      note: 'few_posts',
    })
    expect(done.find('people/bia/medianViews')).toMatchObject({
      value: null,
      note: 'not_calculated',
    })
    expect(interrupted.find('people/active')).toMatchObject({
      value: null,
      note: 'not_calculated',
    })
    expect(interrupted.find('people/ana/about/product')?.value).toBeNull()
  })

  it('gives the reply rate with 20% unchecked, and nothing with more than that', async () => {
    const covered = await read({ mentions: makeAnsweredMentions(2, 6, 2) })
    const uncovered = await read({ mentions: makeAnsweredMentions(2, 5, 3) })

    expect(covered.find('mentions/replyRate/all')).toMatchObject({
      value: 25,
      sample: 8,
      note: 'small_base',
    })
    expect(uncovered.find('mentions/replyRate/all')).toMatchObject({
      value: null,
      note: 'not_calculated',
    })
    expect(covered.find('mentions/replyRate/complaints')?.value).toBeNull()
  })

  it('gives no rhythm for a person whose reading skipped a stretch', async () => {
    const reading = {
      start: '2026-12-01',
      end: '2026-12-14',
      originalsRead: 6,
      reachedLimit: false,
      isContinuous: true,
    }
    const measure = async (isContinuous: boolean) => {
      const { find } = await read({
        representatives: [makeXRepresentative({ reading: { ...reading, isContinuous } })],
      })

      return find('people/ana/postsPerWeek')
    }

    expect(await measure(true)).toMatchObject({ value: 3, sample: 6 })
    expect(await measure(false)).toMatchObject({ value: null, note: 'not_calculated' })
  })

  it('never compares the mention and people numbers with the previous round', async () => {
    saveRound({ startedAt: '2026-10-01T09:00:00-03:00' })
    const round = saveRound({ startedAt: '2026-12-01T09:00:00-03:00' })

    const response = await execute(round)

    const keys = response.indicators.filter((indicator) =>
      /^competitor\/Acme\/(mentions|people)\//.test(indicator.key),
    )
    expect(keys.length).toBeGreaterThan(0)
    expect(keys.every((indicator) => indicator.previous === null)).toBe(true)
  })

  it('compares with the newest earlier round of the same tool with a complete competitor', async () => {
    saveRound({ startedAt: '2026-09-01T09:00:00-03:00', followers: 10 })
    const expected = saveRound({ startedAt: '2026-10-01T09:00:00-03:00', followers: 50 })
    saveRound({ startedAt: '2026-11-01T09:00:00-03:00', status: XCollectionStatus.PARTIAL })
    saveRound({ startedAt: '2026-11-02T09:00:00-03:00', tool: XTool.EXAMPLE })
    const round = saveRound({ startedAt: '2026-12-01T09:00:00-03:00', followers: 80 })
    saveRound({ startedAt: '2026-12-02T09:00:00-03:00' })

    const response = await execute(round)

    expect(response.roundId).toEqual(round.id)
    expect(response.previousRoundId).toEqual(expected.id)
    expect(
      response.indicators.find((indicator) => indicator.key === 'competitor/Acme/followers'),
    ).toMatchObject({ value: 80, previous: 50 })
  })

  it('never compares a claude-code round', async () => {
    saveRound({ startedAt: '2026-10-01T09:00:00-03:00', tool: XTool.CLAUDE_CODE })
    const round = saveRound({ startedAt: '2026-12-01T09:00:00-03:00', tool: XTool.CLAUDE_CODE })

    const response = await execute(round)

    expect(response.previousRoundId).toBeNull()
    expect(response.indicators.every((indicator) => indicator.previous === null)).toBe(true)
  })

  it('returns empty lists for a round without documents', async () => {
    const round = makeXRound({ projectId: project.id })
    xRoundRepository.rounds.push(round)

    const response = await execute(round)

    expect(response).toMatchObject({
      previousRoundId: null,
      indicators: [],
      posts: [],
      mentions: [],
    })
  })

  it('refuses a round that does not exist', async () => {
    await expect(
      sut.execute({ projectId: project.id.toString(), roundId: createID().toString() }),
    ).rejects.toThrow('X_ROUND_NOT_FOUND')
  })
})
