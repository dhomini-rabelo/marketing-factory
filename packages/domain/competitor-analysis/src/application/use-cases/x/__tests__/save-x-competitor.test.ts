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
  XBrandResponse,
  XBrandResponseAuthor,
  XBrandResponseStatus,
  XCollectionStatus,
  XCompetitorDocument,
  XCoverageStatus,
  XEvent,
  XEventKind,
  XMentionSearch,
  XSearchOutcome,
  XSearchMethod,
  XSpeakerInterest,
  XSpeakerRelation,
  XSwitchStatus,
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

  it.each(Object.values(XSearchMethod))('keeps saving a quarter read by %s', async (method) => {
    const base = makeFullDocument()

    await save({
      ...base,
      coverage: [{ ...base.coverage[0], method }, ...base.coverage.slice(1)],
    })

    expect(xRoundRepository.competitors).toHaveLength(1)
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
        reputation: XStageStatus.DONE,
        people: XStageStatus.NOT_STARTED,
      },
      brandReplySearch: null,
      recent: { ...base.recent, start: null, end: null },
      coverage: base.coverage.map((quarter) => ({
        ...quarter,
        status: XCoverageStatus.NOT_STARTED,
      })),
      ...overrides,
    })
  }

  it('accepts a brand without account after reading the mentions and the reputation', async () => {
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

  it('refuses a complete collection without account that did not read the reputation', async () => {
    const mentions = [makeXMention()]
    const { stages } = makeDocumentWithoutAccount({ mentions })

    const issues = await listIssues(
      makeDocumentWithoutAccount({
        mentions,
        stages: { ...stages, reputation: XStageStatus.INTERRUPTED },
      }),
    )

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
    } = makeXCompetitorDocument({
      status: XCollectionStatus.PARTIAL,
      stages: { ...makeXCompetitorDocument().stages, reputation: XStageStatus.INTERRUPTED },
    })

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

describe('SaveXCompetitorUseCase reputation and moments', () => {
  const eventUrl = 'https://x.com/acme/status/100'

  function partial(overrides: Partial<XCompetitorDocument>): Partial<XCompetitorDocument> {
    return { status: XCollectionStatus.PARTIAL, ...overrides }
  }

  function withoutReputation(status: XStageStatus) {
    const base = makeXCompetitorDocument()

    return { ...base.stages, reputation: status }
  }

  function makeEvent(overrides: Partial<XEvent> = {}): XEvent {
    return {
      id: 'data-aug',
      kind: XEventKind.INCIDENT,
      date: '2026-08-11',
      title: 'Data problem reported',
      evidenceUrls: [eventUrl],
      ...overrides,
    }
  }

  function makeMentionSearch(overrides: Partial<XMentionSearch> = {}): XMentionSearch {
    return {
      query: 'acme',
      status: XSearchStatus.DONE,
      resultsRead: 0,
      valid: 0,
      purpose: null,
      start: null,
      end: null,
      reachedLimit: null,
      outcome: null,
      ...overrides,
    }
  }

  async function accept(overrides: Partial<XCompetitorDocument>) {
    const response = await save(makeXCompetitorDocument(partial(overrides)))

    return response.competitor.props.data
  }

  it('requires the reputation reading of every mention and post once the stage is done', async () => {
    const unchecked = {
      mentions: [makeXMention({ speaker: null, brandResponse: null })],
      posts: [makeXPost({ isReply: null })],
      brandReplySearch: null,
    }

    expect(await listIssues(partial(unchecked))).toEqual([
      'mentions[0].speaker:REQUIRED',
      'mentions[0].brandResponse:REQUIRED',
      'posts[0].isReply:REQUIRED',
      'brandReplySearch:REQUIRED',
    ])
    await expect(
      accept({ ...unchecked, stages: withoutReputation(XStageStatus.INTERRUPTED) }),
    ).resolves.toBeDefined()
  })

  it('refuses a speaker, a switch and a moment reference out of the rules', async () => {
    const issues = await listIssues(
      partial({
        mentions: [
          makeXMention({
            speaker: { interest: 'fan' as never, relation: 'friend' as never, evidence: null },
            switch: {
              from: ' ',
              to: 'a'.repeat(121),
              reason: 'a'.repeat(161),
              status: 'left' as never,
            },
            eventId: 'unknown',
          }),
          makeXMention({
            speaker: {
              interest: XSpeakerInterest.AFFILIATE,
              relation: XSpeakerRelation.CUSTOMER,
              evidence: 'a'.repeat(161),
            },
          }),
        ],
      }),
    )

    expect(issues).toEqual([
      'mentions[1].url:DUPLICATED_POST',
      'mentions[0].speaker.interest:INVALID_OPTION',
      'mentions[0].speaker.relation:INVALID_OPTION',
      'mentions[0].speaker.evidence:REQUIRED',
      'mentions[0].switch.from:REQUIRED',
      'mentions[0].switch.to:TOO_LONG',
      'mentions[0].switch.reason:TOO_LONG',
      'mentions[0].switch.status:INVALID_OPTION',
      'mentions[0].eventId:UNKNOWN_REFERENCE',
      'mentions[1].speaker.evidence:TOO_LONG',
    ])
  })

  it('asks who answered, when and where only for a public answer of the brand', async () => {
    const answer = (url: string, brandResponse: Partial<XBrandResponse>) =>
      makeXMention({
        url,
        brandResponse: {
          status: XBrandResponseStatus.NONE_PUBLIC,
          by: null,
          date: null,
          url: null,
          text: null,
          textPt: null,
          ...brandResponse,
        },
      })

    const issues = await listIssues(
      partial({
        mentions: [
          answer('https://x.com/i/status/1', { status: XBrandResponseStatus.REPLIED }),
          answer('https://x.com/i/status/2', {
            status: XBrandResponseStatus.NOT_CHECKED,
            by: XBrandResponseAuthor.COMPANY,
            date: '2026-11-21',
            url: 'https://x.com/acme/status/900',
            text: 'Sorry',
            textPt: 'Desculpe',
          }),
          answer('https://x.com/i/status/3', {
            status: XBrandResponseStatus.REPLIED,
            by: 'bot' as never,
            date: 'yesterday',
            url: `https://x.com/acme/status/${'9'.repeat(100)}`,
            text: 'a'.repeat(281),
            textPt: 'a'.repeat(281),
          }),
          answer('https://x.com/i/status/4', { status: 'maybe' as never }),
        ],
      }),
    )

    expect(issues).toEqual([
      'mentions[0].brandResponse.by:REQUIRED',
      'mentions[0].brandResponse.date:REQUIRED',
      'mentions[0].brandResponse.url:REQUIRED',
      'mentions[1].brandResponse.by:INVALID_OPTION',
      'mentions[1].brandResponse.date:INVALID_OPTION',
      'mentions[1].brandResponse.url:INVALID_OPTION',
      'mentions[1].brandResponse.text:INVALID_OPTION',
      'mentions[1].brandResponse.textPt:INVALID_OPTION',
      'mentions[2].brandResponse.by:INVALID_OPTION',
      'mentions[2].brandResponse.date:INVALID_DATE',
      'mentions[2].brandResponse.url:TOO_LONG',
      'mentions[2].brandResponse.text:TOO_LONG',
      'mentions[2].brandResponse.textPt:TOO_LONG',
      'mentions[3].brandResponse.status:INVALID_OPTION',
    ])
  })

  it('refuses moments that are repeated, out of the period or without a proof', async () => {
    const issues = await listIssues(
      partial({
        posts: [makeXPost()],
        events: [
          makeEvent(),
          makeEvent({
            kind: 'party' as never,
            date: '2025-01-01',
            title: 'a'.repeat(161),
            evidenceUrls: [],
          }),
          makeEvent({
            id: 'a'.repeat(21),
            date: 'August',
            evidenceUrls: [
              'https://x.com/acme',
              `https://x.com/acme/status/${'9'.repeat(100)}`,
            ],
          }),
        ],
      }),
    )

    expect(issues).toEqual([
      'events[1].id:DUPLICATED_NAME',
      'events[1].kind:INVALID_OPTION',
      'events[1].date:INVALID_DATE',
      'events[1].title:TOO_LONG',
      'events[1].evidenceUrls:REQUIRED',
      'events[2].id:TOO_LONG',
      'events[2].date:INVALID_DATE',
      'events[2].evidenceUrls[0]:UNKNOWN_REFERENCE',
      'events[2].evidenceUrls[1]:TOO_LONG',
    ])
  })

  it('saves a switch, a public answer and a moment proven by a mention', async () => {
    const mention = makeXMention({
      speaker: {
        interest: XSpeakerInterest.NONE_DECLARED,
        relation: XSpeakerRelation.CUSTOMER,
        evidence: 'I pay for the team plan',
      },
      switch: { from: 'Acme', to: 'Other', reason: null, status: XSwitchStatus.THREATENS },
      brandResponse: {
        status: XBrandResponseStatus.REPLIED,
        by: XBrandResponseAuthor.COMPANY,
        date: '2026-11-21',
        url: 'https://x.com/acme/status/900',
        text: null,
        textPt: null,
      },
      eventId: 'data-aug',
    })
    const events = [makeEvent({ evidenceUrls: ['https://x.com/i/status/200'] })]

    const saved = await accept({ mentions: [mention], events })

    expect(saved.mentions).toEqual([mention])
    expect(saved.events).toEqual(events)
  })

  it('refuses a search with a half period, an unknown purpose or an unexplained failure', async () => {
    const issues = await listIssues(
      partial({
        mentionSearches: [
          makeMentionSearch({ purpose: 'gossip' as never, start: '2026-01-01' }),
          makeMentionSearch({ start: '2026-07-01', end: '2026-01-01' }),
          makeMentionSearch({ end: '2026-07-01', outcome: 'broken' as never }),
          makeMentionSearch({ outcome: XSearchOutcome.OPERATOR_FAILED }),
        ],
      }),
    )

    expect(issues).toEqual([
      'mentionSearches[0].end:REQUIRED',
      'mentionSearches[0].purpose:INVALID_OPTION',
      'mentionSearches[1].end:INVALID_DATE',
      'mentionSearches[2].start:REQUIRED',
      'mentionSearches[2].outcome:INVALID_OPTION',
      'limits.missing:REQUIRED',
    ])
  })

  it('accepts a failed operator with its reason written down', async () => {
    await expect(
      accept({
        mentionSearches: [makeMentionSearch({ outcome: XSearchOutcome.OPERATOR_FAILED })],
        limits: {
          postsSeen: 0,
          notes: null,
          missing: [{ field: 'mentionSearches', reason: 'OR returned nothing' }],
        },
      }),
    ).resolves.toBeDefined()
  })

  it('takes a recent reading of ninety days', async () => {
    const base = makeXCompetitorDocument()

    const saved = await accept({
      recent: { ...base.recent, start: '2026-09-27', end: '2026-12-26' },
      posts: [makeXPost({ source: XPostSource.RECENT, publishedAt: '2026-09-27' })],
    })

    expect(saved.posts).toHaveLength(1)
  })

  const numbers = (length: number) => Array.from({ length }, (_, index) => index + 1)
  const mentionsOf = (count: number) =>
    numbers(count).map((index) => makeXMention({ url: `https://x.com/i/status/${index}` }))
  const text = (length: number) => 'a'.repeat(length)
  const link = (length: number) => eventUrl.replace(/100$/, '').padEnd(length, '9')
  const switchWith = (change: { from?: string; to?: string; reason?: string }) => ({
    mentions: [
      makeXMention({
        switch: {
          from: 'Acme',
          to: null,
          reason: null,
          status: XSwitchStatus.THREATENS,
          ...change,
        },
      }),
    ],
  })
  const answerWith = (answer: { url?: string; text?: string; textPt?: string }) => ({
    mentions: [
      makeXMention({
        brandResponse: {
          status: XBrandResponseStatus.REPLIED,
          by: XBrandResponseAuthor.COMPANY,
          date: '2026-11-21',
          url: 'https://x.com/acme/status/900',
          text: null,
          textPt: null,
          ...answer,
        },
      }),
    ],
  })

  it.each([
    {
      name: 'mentions',
      limit: 150,
      issue: 'mentions:TOO_MANY_ITEMS',
      build: (size: number) => ({ mentions: mentionsOf(size) }),
    },
    {
      name: 'mention searches',
      limit: 8,
      issue: 'mentionSearches:TOO_MANY_ITEMS',
      build: (size: number) => ({
        mentionSearches: numbers(size).map(() => makeMentionSearch()),
      }),
    },
    {
      name: 'signals',
      limit: 222,
      issue: 'signals:TOO_MANY_ITEMS',
      build: (size: number) => ({
        posts: [makeXPost()],
        signals: numbers(size).map((index) =>
          makeXSignal({ id: `s${index}`, topic: 'Price', sourceUrl: eventUrl }),
        ),
      }),
    },
    {
      name: 'moments',
      limit: 12,
      issue: 'events:TOO_MANY_ITEMS',
      build: (size: number) => ({
        posts: [makeXPost()],
        events: numbers(size).map((index) => makeEvent({ id: `e${index}` })),
      }),
    },
    {
      name: 'proofs of a moment',
      limit: 6,
      issue: 'events[0].evidenceUrls:TOO_MANY_ITEMS',
      build: (size: number) => ({
        posts: [makeXPost()],
        events: [makeEvent({ evidenceUrls: numbers(size).map(() => eventUrl) })],
      }),
    },
    {
      name: 'moment id',
      limit: 20,
      issue: 'events[0].id:TOO_LONG',
      build: (size: number) => ({
        posts: [makeXPost()],
        events: [makeEvent({ id: text(size) })],
      }),
    },
    {
      name: 'speaker evidence',
      limit: 160,
      issue: 'mentions[0].speaker.evidence:TOO_LONG',
      build: (size: number) => ({
        mentions: [
          makeXMention({
            speaker: {
              interest: XSpeakerInterest.AFFILIATE,
              relation: XSpeakerRelation.CUSTOMER,
              evidence: text(size),
            },
          }),
        ],
      }),
    },
    {
      name: 'switch origin',
      limit: 120,
      issue: 'mentions[0].switch.from:TOO_LONG',
      build: (size: number) => switchWith({ from: text(size) }),
    },
    {
      name: 'switch destination',
      limit: 120,
      issue: 'mentions[0].switch.to:TOO_LONG',
      build: (size: number) => switchWith({ to: text(size) }),
    },
    {
      name: 'switch reason',
      limit: 160,
      issue: 'mentions[0].switch.reason:TOO_LONG',
      build: (size: number) => switchWith({ reason: text(size) }),
    },
    {
      name: 'brand answer text',
      limit: 280,
      issue: 'mentions[0].brandResponse.text:TOO_LONG',
      build: (size: number) => answerWith({ text: text(size) }),
    },
    {
      name: 'brand answer translation',
      limit: 280,
      issue: 'mentions[0].brandResponse.textPt:TOO_LONG',
      build: (size: number) => answerWith({ textPt: text(size) }),
    },
    {
      name: 'brand answer link',
      limit: 120,
      issue: 'mentions[0].brandResponse.url:TOO_LONG',
      build: (size: number) => answerWith({ url: link(size) }),
    },
    {
      name: 'moment title',
      limit: 160,
      issue: 'events[0].title:TOO_LONG',
      build: (size: number) => ({
        posts: [makeXPost()],
        events: [makeEvent({ title: text(size) })],
      }),
    },
    {
      name: 'moment proof link',
      limit: 120,
      issue: 'events[0].evidenceUrls[0]:TOO_LONG',
      build: (size: number) => ({
        posts: [makeXPost({ url: link(size) })],
        events: [makeEvent({ evidenceUrls: [link(size)] })],
      }),
    },
  ])('accepts $name up to $limit and refuses one more', async ({ limit, issue, build }) => {
    expect(await listIssues(partial(build(limit + 1)))).toContain(issue)
    await expect(accept(build(limit))).resolves.toBeDefined()
  })
})
