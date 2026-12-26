import { createID } from '@domain/base'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import {
  makeXMention,
  makeXPost,
  makeXRepresentative,
  makeXRepresentativePost,
  makeXVideo,
} from '@domain/competitor-analysis/application/__tests__/factories/x-competitor'
import {
  makeXCompetitorData,
  makeXCompetitorDocument,
  makeXRound,
  makeXSignal,
} from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryXRoundRepository } from '@domain/competitor-analysis/application/__tests__/repositories/x-round'
import { SaveXCompetitorUseCase } from '@domain/competitor-analysis/application/use-cases/x/save-x-competitor/save-x-competitor'
import {
  XCollectionStatus,
  XCompetitorDocument,
  XCoverageStatus,
  XPostSource,
  XProfileStatus,
  XSearchStatus,
  XSignalOrigin,
  XStageStatus,
  XVideoWatched,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

let projectRepository: InMemoryProjectRepository
let xRoundRepository: InMemoryXRoundRepository
let sut: SaveXCompetitorUseCase
const project = makeProject()
const round = makeXRound({
  projectId: project.id,
  expectedCompetitors: [
    { name: 'Acme', normalizedName: 'acme' },
    { name: 'Other', normalizedName: 'other' },
  ],
})

beforeEach(() => {
  projectRepository = new InMemoryProjectRepository()
  xRoundRepository = new InMemoryXRoundRepository()
  projectRepository.items.push(project)
  xRoundRepository.rounds.push(round)
  sut = new SaveXCompetitorUseCase({ project: projectRepository, xRound: xRoundRepository })
})

function save(data: XCompetitorDocument, name = 'Acme') {
  return sut.execute({
    projectId: project.id.toValue(),
    roundId: round.id.toValue(),
    name,
    data,
  })
}

async function listIssues(overrides: Partial<XCompetitorDocument>) {
  const error = await save(makeXCompetitorDocument(overrides)).then(
    () => null,
    (rejection) => rejection,
  )

  expect(error).not.toBeNull()
  expect(xRoundRepository.competitors).toHaveLength(0)

  return (error.fields as { field: string; code: string }[]).map(
    (issue) => `${issue.field}:${issue.code}`,
  )
}

function makeFullDocument(): XCompetitorDocument {
  const profileUrl = 'https://x.com/acme'

  return makeXCompetitorDocument({
    themes: [{ name: 'Notes', description: 'Automatic meeting notes' }],
    posts: [
      makeXPost({ theme: 'notes', opened: true, repliesRead: 3, video: makeXVideo() }),
      makeXPost({
        url: 'https://x.com/acme/status/101',
        source: XPostSource.SEARCH,
        publishedAt: '2026-02-01',
      }),
    ],
    mentions: [makeXMention()],
    mentionSearches: [
      {
        query: 'acme',
        status: makeSearchStatus(),
        resultsRead: 1,
        valid: 1,
        purpose: null,
        start: null,
        end: null,
        reachedLimit: null,
        outcome: null,
      },
    ],
    signals: [
      makeXSignal({ id: 's1', sourceUrl: 'https://twitter.com/acme/status/100' }),
      makeXSignal({
        id: 's2',
        origin: XSignalOrigin.MENTION,
        sourceUrl: 'https://x.com/i/status/200',
      }),
    ],
    positioning: {
      promise: { text: 'No typing', evidenceUrls: [profileUrl] },
      audience: null,
      proof: null,
      difference: null,
    },
    summary: ['first', 'second', 'third'].map((claim) => ({
      claim,
      evidenceUrls: ['https://x.com/acme/status/100'],
      useForUs: 'Show the notes',
    })),
    representatives: [
      makeXRepresentative({
        posts: [
          makeXRepresentativePost({ publishedAt: '2026-10-01', text: '' }),
        ],
      }),
    ],
  })
}

function makeSearchStatus() {
  return 'done' as XCompetitorDocument['mentionSearches'][number]['status']
}

describe('SaveXCompetitorUseCase', () => {
  it('saves a full document under the name of the round', async () => {
    const data = makeFullDocument()

    const response = await save(data, '  ACME ')

    expect(response.wasCreated).toBe(true)
    expect(response.competitor.props.name).toBe('Acme')
    expect(response.competitor.props.data).toEqual(data)
    expect(xRoundRepository.competitors).toHaveLength(1)
  })

  it('replaces the document saved before', async () => {
    await save(makeXCompetitorDocument({ status: XCollectionStatus.PARTIAL }))

    const response = await save(makeFullDocument())

    expect(response.wasCreated).toBe(false)
    expect(xRoundRepository.competitors).toHaveLength(1)
    expect(xRoundRepository.competitors[0].props.data.posts).toHaveLength(2)
  })

  it('refuses a competitor outside the expected ones, a missing round and project', async () => {
    await expect(save(makeXCompetitorDocument(), 'Unknown')).rejects.toMatchObject({
      response: { code: 'COMPETITOR_NOT_FOUND' },
    })

    await expect(
      sut.execute({
        projectId: project.id.toValue(),
        roundId: createID().toValue(),
        name: 'Acme',
        data: makeXCompetitorDocument(),
      }),
    ).rejects.toMatchObject({ response: { code: 'X_ROUND_NOT_FOUND' } })

    await expect(
      sut.execute({
        projectId: createID().toValue(),
        roundId: round.id.toValue(),
        name: 'Acme',
        data: makeXCompetitorDocument(),
      }),
    ).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
  })

  it('turns third party links anonymous and hides the handles of third parties', async () => {
    xRoundRepository.competitors.push(
      makeXCompetitorData({
        roundId: round.id,
        name: 'Other',
        data: makeXCompetitorDocument({
          representatives: [makeXRepresentative({ handle: 'bob' })],
        }),
      }),
    )
    const mentionUrl = 'https://twitter.com/stranger/status/200?s=20'
    const text = '@Acme @ana @BOB and @stranger, write to me@mail.com'

    const response = await save(
      makeXCompetitorDocument({
        representatives: [makeXRepresentative()],
        mentions: [makeXMention({ url: mentionUrl, text, textPt: text })],
        signals: [
          makeXSignal({
            id: 's1',
            origin: XSignalOrigin.MENTION,
            sourceUrl: mentionUrl,
            quote: text,
            quotePt: text,
          }),
        ],
        positioning: {
          promise: { text: 'Loved', evidenceUrls: [mentionUrl] },
          audience: null,
          proof: null,
          difference: null,
        },
        summary: ['first', 'second', 'third'].map((claim) => ({
          claim,
          evidenceUrls: [mentionUrl],
          useForUs: 'Quote it',
        })),
      }),
    )

    const saved = response.competitor.props.data
    const anonymousUrl = 'https://x.com/i/status/200'
    const redactedText = '@Acme @ana @BOB and @…, write to me@mail.com'
    expect(saved.mentions[0]).toMatchObject({
      url: anonymousUrl,
      text: redactedText,
      textPt: redactedText,
    })
    expect(saved.signals[0]).toMatchObject({
      sourceUrl: anonymousUrl,
      quote: redactedText,
      quotePt: redactedText,
    })
    expect(saved.positioning.promise?.evidenceUrls).toEqual([anonymousUrl])
    expect(saved.summary[0].evidenceUrls).toEqual([anonymousUrl])
  })

  function makeDocumentWithoutAccount(
    overrides: Partial<XCompetitorDocument> = {},
  ): XCompetitorDocument {
    const base = makeXCompetitorDocument()

    return makeXCompetitorDocument({
      profile: {
        ...base.profile,
        status: XProfileStatus.NOT_FOUND,
        handle: null,
        url: null,
        handleSource: null,
      },
      stages: {
        recent: XStageStatus.NOT_STARTED,
        best: XStageStatus.NOT_STARTED,
        inside: XStageStatus.NOT_STARTED,
        conversations: XStageStatus.NOT_STARTED,
        mentions: XStageStatus.DONE,
        reputation: XStageStatus.NOT_STARTED,
        people: XStageStatus.NOT_STARTED,
      },
      recent: { ...base.recent, start: null, end: null },
      coverage: base.coverage.map((quarter) => ({
        ...quarter,
        status: XCoverageStatus.NOT_STARTED,
      })),
      ...overrides,
    })
  }

  it('accepts a brand without account after reading only the mentions', async () => {
    const response = await save(
      makeDocumentWithoutAccount({
        mentions: [makeXMention()],
        signals: [
          makeXSignal({
            id: 's1',
            origin: XSignalOrigin.MENTION,
            sourceUrl: 'https://x.com/i/status/200',
          }),
        ],
      }),
    )

    expect(response.wasCreated).toBe(true)
    expect(response.competitor.props.data.mentions).toHaveLength(1)
    expect(response.competitor.props.data.signals).toHaveLength(1)
  })

  it('refuses a complete collection with posts of an account that was not found', async () => {
    const document = makeDocumentWithoutAccount({
      posts: [makeXPost()],
      mentions: [makeXMention()],
    })

    const issues = await listIssues(document)

    expect(issues).toEqual(['status:INVALID_OPTION'])
  })

  it('saves signal ids without surrounding spaces', async () => {
    const response = await save(
      makeXCompetitorDocument({
        status: XCollectionStatus.PARTIAL,
        mentions: [makeXMention()],
        signals: [
          makeXSignal({
            id: ' s1 ',
            origin: XSignalOrigin.MENTION,
            sourceUrl: 'https://x.com/i/status/200',
          }),
        ],
      }),
    )

    expect(response.competitor.props.data.signals[0].id).toBe('s1')
  })

  it('requires every stage and three conclusions to be complete', async () => {
    const base = makeXCompetitorDocument()

    const issues = await listIssues({
      stages: { ...base.stages, people: XStageStatus.INTERRUPTED },
    })

    expect(issues).toEqual(['status:INVALID_OPTION', 'summary:REQUIRED'])
  })

  it('refuses a complete collection that does not report the reputation stage', async () => {
    const { reputation: _reputation, ...stages } = makeXCompetitorDocument().stages

    const issues = await listIssues({ stages: stages as XCompetitorDocument['stages'] })

    expect(issues).toEqual(['status:INVALID_OPTION', 'summary:REQUIRED'])
  })

  it('saves the fields a collection does not send as empty values', async () => {
    const {
      brandReplySearch: _brandReplySearch,
      events: _events,
      ...base
    } = makeXCompetitorDocument({ status: XCollectionStatus.PARTIAL })

    const response = await save(base as XCompetitorDocument)

    expect(response.competitor.props.data).toMatchObject({ brandReplySearch: null, events: [] })
  })

  it('accepts an unfinished collection as partial', async () => {
    const base = makeXCompetitorDocument()

    const response = await save({
      ...base,
      status: XCollectionStatus.PARTIAL,
      stages: { ...base.stages, people: XStageStatus.INTERRUPTED },
    })

    expect(response.wasCreated).toBe(true)
  })

  it('refuses best done with unfinished quarters and unavailable without a reason', async () => {
    const base = makeXCompetitorDocument()

    const issues = await listIssues({
      status: XCollectionStatus.PARTIAL,
      coverage: [
        { ...base.coverage[0], status: XCoverageStatus.UNAVAILABLE },
        { ...base.coverage[1], status: XCoverageStatus.INTERRUPTED, start: '2026-03-01' },
        base.coverage[2],
      ],
    })

    expect(issues).toEqual(
      expect.arrayContaining([
        'stages.best:INVALID_OPTION',
        'coverage:REQUIRED',
        'coverage[1].start:INVALID_DATE',
        'limits.missing:REQUIRED',
      ]),
    )
  })

  it.each([XCoverageStatus.DONE, XCoverageStatus.CONFIRMED_EMPTY])(
    'refuses a %s quarter without the search that read it',
    async (status) => {
      const base = makeXCompetitorDocument()

      const issues = await listIssues({
        status: XCollectionStatus.PARTIAL,
        coverage: [
          { ...base.coverage[0], status, query: null, method: null },
          ...base.coverage.slice(1),
        ],
      })

      expect(issues).toEqual(['coverage[0].query:REQUIRED', 'coverage[0].method:REQUIRED'])
    },
  )

  it('refuses an oldest read post dated before the recent window', async () => {
    const { recent } = makeXCompetitorDocument()

    const issues = await listIssues({
      status: XCollectionStatus.PARTIAL,
      recent: { ...recent, oldestPostRead: '2026-09-27' },
    })

    expect(issues).toEqual(['recent.oldestPostRead:INVALID_DATE'])
  })

  it('accepts an oldest read post from the first day of the recent window', async () => {
    const base = makeXCompetitorDocument()

    const response = await save({
      ...base,
      status: XCollectionStatus.PARTIAL,
      recent: { ...base.recent, oldestPostRead: base.recent.start },
    })

    expect(response.wasCreated).toBe(true)
  })

  it('refuses a repost whose original is older than the recent window', async () => {
    const issues = await listIssues({
      status: XCollectionStatus.PARTIAL,
      posts: [makeXPost({ isRepost: true, publishedAt: '2026-09-27' })],
    })

    expect(issues).toEqual(['posts[0].publishedAt:INVALID_DATE'])
  })

  it('returns every wrong value of the document at once with its path', async () => {
    const base = makeXCompetitorDocument()

    const issues = await listIssues({
      status: XCollectionStatus.PARTIAL,
      collectedAt: '2026-12-27',
      profile: { ...base.profile, handle: null, joinedAt: '2021-13', followers: -1 },
      searchCheck: { ...base.searchCheck, expected: 1, found: 2 },
      posts: [
        makeXPost({
          url: 'https://x.com/acme',
          publishedAt: '2026-01-01',
          text: 'x'.repeat(1001),
          theme: 'Ghost',
          metrics: { ...makeXPost().metrics, likes: 1.5 },
          textPt: 'translated',
          repliesRead: 1,
        }),
        makeXPost(),
        makeXPost({ url: 'https://twitter.com/i/status/100' }),
      ],
      limits: { postsSeen: -1, notes: null, missing: [] },
    })

    expect(issues).toEqual(
      expect.arrayContaining([
        'collectedAt:INVALID_DATE',
        'profile.handle:REQUIRED',
        'profile.joinedAt:INVALID_DATE',
        'profile.followers:INVALID_NUMBER',
        'searchCheck.found:INVALID_NUMBER',
        'posts[0].url:INVALID_POST_URL',
        'posts[0].publishedAt:INVALID_DATE',
        'posts[0].text:TOO_LONG',
        'posts[0].theme:UNKNOWN_REFERENCE',
        'posts[0].metrics.likes:INVALID_NUMBER',
        'posts[0].textPt:INVALID_OPTION',
        'posts[0].repliesRead:INVALID_OPTION',
        'posts[2].url:DUPLICATED_POST',
        'limits.postsSeen:INVALID_NUMBER',
      ]),
    )
  })

  it('refuses links, videos and lists out of the rules', async () => {
    const issues = await listIssues({
      status: XCollectionStatus.PARTIAL,
      themes: [
        { name: 'Notes', description: 'a' },
        { name: ' notes ', description: 'b' },
      ],
      posts: [
        makeXPost({
          links: [
            { url: 'nope', destination: null, placement: 'first_reply' as never, offer: null },
          ],
        }),
        makeXPost({
          url: 'https://x.com/acme/status/101',
          opened: true,
          video: makeXVideo({ watched: XVideoWatched.NOT_WATCHED }),
        }),
      ],
      representatives: [
        makeXRepresentative({ evidenceType: 'company_post' as never }),
        makeXRepresentative({ handle: 'ANA' }),
      ],
    })

    expect(issues).toEqual(
      expect.arrayContaining([
        'themes[1].name:DUPLICATED_NAME',
        'posts[0].links[0].url:INVALID_URL',
        'posts[0].links[0].placement:INVALID_OPTION',
        'posts[1].video.firstScene:INVALID_OPTION',
        'posts[1].video.beats:INVALID_OPTION',
        'representatives[0].evidenceUrl:REQUIRED',
        'representatives[1].handle:DUPLICATED_NAME',
      ]),
    )
  })

  it('refuses signals and proofs that point outside the document', async () => {
    const issues = await listIssues({
      status: XCollectionStatus.PARTIAL,
      signals: [
        makeXSignal({ id: 's1', sourceUrl: 'https://x.com/i/status/999' }),
        makeXSignal({ id: 's1', origin: XSignalOrigin.CATEGORY, brandReplied: true }),
      ],
      summary: [
        { claim: 'Claim', useForUs: 'Use', evidenceUrls: ['https://x.com/i/status/999'] },
      ],
    })

    expect(issues).toEqual([
      'signals[1].id:DUPLICATED_NAME',
      'signals[0].sourceUrl:UNKNOWN_REFERENCE',
      'signals[1].origin:INVALID_OPTION',
      'signals[1].brandReplied:INVALID_OPTION',
      'summary[0].evidenceUrls[0]:UNKNOWN_REFERENCE',
    ])
  })

  it('accepts a search query of 200 characters and refuses a longer one', async () => {
    const withQuery = (length: number) => ({
      status: XCollectionStatus.PARTIAL,
      mentionSearches: [
        {
          query: 'a'.repeat(length),
          purpose: null,
          status: XSearchStatus.DONE,
          resultsRead: 0,
          valid: 0,
          start: null,
          end: null,
          reachedLimit: null,
          outcome: null,
        },
      ],
    })

    expect(await listIssues(withQuery(201))).toEqual(['mentionSearches[0].query:TOO_LONG'])
    await expect(save(makeXCompetitorDocument(withQuery(200)))).resolves.toBeDefined()
  })

  it('saves the link of a signal item without its author', async () => {
    const response = await save(
      makeXCompetitorDocument({
        status: XCollectionStatus.PARTIAL,
        posts: [makeXPost()],
        signals: [
          makeXSignal({
            id: 's1',
            sourceUrl: 'https://x.com/i/status/100',
            itemUrl: 'https://x.com/someone/status/555?s=20',
          }),
        ],
      }),
    )

    expect(response.competitor.props.data.signals[0].itemUrl).toBe('https://x.com/i/status/555')
  })

  it('refuses a signal item link that is not a short post link', async () => {
    const issues = await listIssues({
      status: XCollectionStatus.PARTIAL,
      posts: [makeXPost()],
      signals: [
        makeXSignal({
          id: 's1',
          sourceUrl: 'https://x.com/i/status/100',
          itemUrl: 'https://example.com/post',
        }),
        makeXSignal({
          id: 's2',
          sourceUrl: 'https://x.com/i/status/100',
          itemUrl: `https://example.com/${'a'.repeat(120)}`,
        }),
      ],
    })

    expect(issues).toEqual([
      'signals[0].itemUrl:INVALID_POST_URL',
      'signals[1].itemUrl:TOO_LONG',
    ])
  })

  it('limits the topics of the round to fifteen, not counting the replaced document', async () => {
    const makeSignals = (topics: string[]) =>
      topics.map((topic, index) =>
        makeXSignal({ id: `s${index}`, topic, sourceUrl: 'https://x.com/i/status/100' }),
      )
    const topics = Array.from({ length: 14 }, (_, index) => `topic ${index}`)
    const withTopics = (signalTopics: string[]) =>
      makeXCompetitorDocument({
        status: XCollectionStatus.PARTIAL,
        posts: [makeXPost()],
        signals: makeSignals(signalTopics),
      })
    xRoundRepository.competitors.push(
      makeXCompetitorData({ roundId: round.id, name: 'Other', data: withTopics(topics) }),
    )
    await save(withTopics(['old topic']))

    const response = await save(withTopics([' TOPIC 0 ', 'new topic']))

    expect(response.wasCreated).toBe(false)
    await expect(save(withTopics(['fifteenth', 'sixteenth']))).rejects.toMatchObject({
      fields: [{ field: 'signals[1].topic', code: 'TOO_MANY_ITEMS' }],
    })
  })
})
