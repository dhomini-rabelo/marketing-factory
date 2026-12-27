import { createID } from '@domain/base'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { makeXVideo } from '@domain/competitor-analysis/application/__tests__/factories/x-competitor'
import {
  makeXCompetitorData,
  makeXCompetitorDocument,
  makeXCreatorsDocument,
  makeXRound,
  makeXSignal,
} from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryXRoundRepository } from '@domain/competitor-analysis/application/__tests__/repositories/x-round'
import { SaveXCreatorsUseCase } from '@domain/competitor-analysis/application/use-cases/x/save-x-creators/save-x-creators'
import {
  XCollectionStatus,
  XSearchStatus,
  XSignalOrigin,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import {
  XContentLanguage,
  XCreator,
  XCreatorType,
  XCreatorVideo,
  XCreatorsDocument,
  XDisclosure,
  XVideoApproach,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

let projectRepository: InMemoryProjectRepository
let xRoundRepository: InMemoryXRoundRepository
let sut: SaveXCreatorsUseCase
const project = makeProject()
const round = makeXRound({
  projectId: project.id,
  expectedCompetitors: [{ name: 'Acme', normalizedName: 'acme' }],
})

beforeEach(() => {
  projectRepository = new InMemoryProjectRepository()
  xRoundRepository = new InMemoryXRoundRepository()
  projectRepository.items.push(project)
  xRoundRepository.rounds.push(round)
  sut = new SaveXCreatorsUseCase({ project: projectRepository, xRound: xRoundRepository })
})

function makeVideo(overrides: Partial<XCreatorVideo> = {}): XCreatorVideo {
  return {
    url: 'https://x.com/maria/status/300',
    publishedAt: '2026-10-10',
    text: 'Testing meeting recorders',
    textPt: null,
    textTruncated: false,
    metrics: { views: 10, likes: 1, replies: 0, reposts: 0, bookmarks: null },
    metricsApproximate: false,
    opened: false,
    repliesRead: 0,
    durationSeconds: 60,
    tools: ['Acme'],
    approach: XVideoApproach.REVIEW,
    disclosure: XDisclosure.NOT_DECLARED,
    disclosureEvidence: null,
    hasAffiliateLink: null,
    video: null,
    ...overrides,
  }
}

function makeCreator(overrides: Partial<XCreator> = {}): XCreator {
  return {
    handle: 'maria',
    profileUrl: 'https://x.com/maria',
    name: 'Maria',
    bio: null,
    followers: null,
    followersApproximate: false,
    language: XContentLanguage.PT,
    type: XCreatorType.REVIEWER,
    typeReason: 'Reviews tools every week',
    angle: null,
    videos: [makeVideo()],
    ...overrides,
  }
}

function makeSearches(count: number, status = XSearchStatus.DONE) {
  return Array.from({ length: count }, (_, index) => ({
    query: `term ${index}`,
    half: 1 as const,
    status,
    resultsRead: 0,
    valid: 0,
  }))
}

function makeCreators(count: number, openedCount: number) {
  return Array.from({ length: count }, (_, index) =>
    makeCreator({
      handle: `creator${index}`,
      videos: [
        makeVideo({ url: `https://x.com/a/status/${index}`, opened: index < openedCount }),
      ],
    }),
  )
}

function makeDocument(overrides: Partial<XCreatorsDocument> = {}): XCreatorsDocument {
  return makeXCreatorsDocument({ searches: makeSearches(16), ...overrides })
}

function save(data: XCreatorsDocument) {
  return sut.execute({ projectId: project.id.toValue(), roundId: round.id.toValue(), data })
}

async function listIssues(overrides: Partial<XCreatorsDocument>) {
  const error = await save(makeDocument(overrides)).then(
    () => null,
    (rejection) => rejection,
  )

  expect(error).not.toBeNull()
  expect(xRoundRepository.documents).toHaveLength(0)

  return (error.fields as { field: string; code: string }[]).map(
    (issue) => `${issue.field}:${issue.code}`,
  )
}

describe('SaveXCreatorsUseCase', () => {
  it('creates the document and replaces it on the next save', async () => {
    const data = makeDocument({
      creators: [
        makeCreator({
          videos: [makeVideo({ opened: true, repliesRead: 6, video: makeXVideo() })],
        }),
      ],
      signals: [
        makeXSignal({
          id: 's1',
          origin: XSignalOrigin.CREATOR_VIDEO,
          sourceUrl: 'https://twitter.com/maria/status/300',
        }),
      ],
      summary: [
        { claim: 'Few videos', evidenceUrls: ['https://x.com/i/status/300'], useForUs: 'Post' },
      ],
      approachNotes: [{ approach: XVideoApproach.REVIEW, howItIsMade: 'Screen recording' }],
    })

    const first = await save(data)
    const second = await save(makeDocument())

    expect(first.wasCreated).toBe(true)
    expect(first.document.props.data).toEqual(data)
    expect(second.wasCreated).toBe(false)
    expect(xRoundRepository.documents).toHaveLength(1)
  })

  it('removes third party handles and keeps the handles of saved competitors', async () => {
    xRoundRepository.competitors.push(
      makeXCompetitorData({
        roundId: round.id,
        name: 'Acme',
        normalizedName: 'acme',
        data: makeXCompetitorDocument({
          profile: { ...makeXCompetitorDocument().profile, handle: 'acme' },
        }),
      }),
    )

    const { document } = await save(
      makeDocument({
        outOfFilter: [
          {
            url: 'https://x.com/joe/status/400',
            publishedAt: '2024-01-01',
            text: '@joe tried @acme',
            reason: 'Too old',
            metrics: makeVideo().metrics,
            metricsApproximate: false,
          },
        ],
      }),
    )

    expect((document.props.data as XCreatorsDocument).outOfFilter[0]).toMatchObject({
      url: 'https://x.com/i/status/400',
      text: '@… tried @acme',
    })
  })

  it('accepts an empty partial map', async () => {
    const { wasCreated } = await save(
      makeDocument({ status: XCollectionStatus.PARTIAL, searches: [] }),
    )

    expect(wasCreated).toBe(true)
  })

  it('refuses complete with missing or interrupted searches', async () => {
    expect(await listIssues({ searches: makeSearches(15) })).toEqual(['status:INVALID_OPTION'])
    expect(
      await listIssues({ searches: makeSearches(16, XSearchStatus.INTERRUPTED) }),
    ).toEqual(['status:INVALID_OPTION'])
  })

  it('refuses repeated creators and videos', async () => {
    const issues = await listIssues({
      creators: [makeCreator(), makeCreator({ handle: 'MARIA' })],
    })

    expect(issues).toEqual([
      'creators[1].handle:DUPLICATED_NAME',
      'creators[1].videos[0].url:DUPLICATED_POST',
    ])
  })

  it('accepts sixteen searches, fifteen creators and eight opened videos', async () => {
    const { wasCreated } = await save(makeDocument({ creators: makeCreators(15, 8) }))

    expect(wasCreated).toBe(true)
  })

  it('refuses one search and one creator above the limits', async () => {
    const issues = await listIssues({
      status: XCollectionStatus.PARTIAL,
      searches: makeSearches(17),
      creators: makeCreators(16, 0),
    })

    expect(issues).toEqual(['searches:TOO_MANY_ITEMS', 'creators:TOO_MANY_ITEMS'])
  })

  it('refuses a creator without video and more than eight opened videos', async () => {
    expect(await listIssues({ creators: makeCreators(9, 9) })).toEqual([
      'creators:TOO_MANY_ITEMS',
    ])
    expect(await listIssues({ creators: [makeCreator({ videos: [] })] })).toEqual([
      'creators[0].videos:REQUIRED',
    ])
  })

  it('refuses a filled closed video and a declared disclosure without evidence', async () => {
    const issues = await listIssues({
      creators: [
        makeCreator({
          videos: [
            makeVideo({
              tools: [],
              disclosure: XDisclosure.DECLARED,
              repliesRead: 2,
              video: makeXVideo(),
            }),
          ],
        }),
      ],
    })

    expect(issues).toEqual([
      'creators[0].videos[0].tools:REQUIRED',
      'creators[0].videos[0].disclosureEvidence:REQUIRED',
      'creators[0].videos[0].video:INVALID_OPTION',
      'creators[0].videos[0].repliesRead:INVALID_OPTION',
    ])
  })

  it('refuses signals and proofs that point outside the recorded videos', async () => {
    const issues = await listIssues({
      creators: [makeCreator()],
      signals: [makeXSignal({ id: 's1', origin: XSignalOrigin.REPLY })],
      summary: [
        { claim: 'Claim', evidenceUrls: ['https://x.com/i/status/999'], useForUs: 'Use' },
      ],
    })

    expect(issues).toEqual([
      'signals[0].origin:INVALID_OPTION',
      'summary[0].evidenceUrls[0]:UNKNOWN_REFERENCE',
    ])
  })

  it('counts the topics of the round without the replaced document', async () => {
    const signals = (topics: string[]) =>
      topics.map((topic, index) =>
        makeXSignal({
          id: `s${index}`,
          topic,
          origin: XSignalOrigin.CREATOR_VIDEO,
          sourceUrl: 'https://x.com/i/status/300',
        }),
      )
    const tenTopics = Array.from({ length: 10 }, (_, index) => `topic ${index}`)
    await save(makeDocument({ creators: [makeCreator()], signals: signals(tenTopics) }))

    const replaced = await save(
      makeDocument({ creators: [makeCreator()], signals: signals(['another']) }),
    )

    expect(replaced.wasCreated).toBe(false)
  })

  it('refuses a round that does not exist', async () => {
    await expect(
      sut.execute({
        projectId: project.id.toValue(),
        roundId: createID().toValue(),
        data: makeDocument(),
      }),
    ).rejects.toMatchObject({ response: { code: 'X_ROUND_NOT_FOUND' } })
  })
})
