import { createID } from '@domain/base'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import {
  makeXCategoryDocument,
  makeXCreatorsDocument,
  makeXRound,
  makeXRoundDocument,
  makeXSignal,
} from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryXRoundRepository } from '@domain/competitor-analysis/application/__tests__/repositories/x-round'
import { SaveXCategoryUseCase } from '@domain/competitor-analysis/application/use-cases/x/save-x-category/save-x-category'
import {
  XCollectionStatus,
  XOpening,
  XPostFormat,
  XSearchStatus,
  XSignalOrigin,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import {
  XCategoryDocument,
  XCategoryPost,
  XCategoryRequest,
  XCategorySearchKind,
  XCategoryTerm,
  XContentLanguage,
  XRoundDocumentKind,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

let projectRepository: InMemoryProjectRepository
let xRoundRepository: InMemoryXRoundRepository
let sut: SaveXCategoryUseCase
const project = makeProject()
const round = makeXRound({ projectId: project.id })

beforeEach(() => {
  projectRepository = new InMemoryProjectRepository()
  xRoundRepository = new InMemoryXRoundRepository()
  projectRepository.items.push(project)
  xRoundRepository.rounds.push(round)
  sut = new SaveXCategoryUseCase({ project: projectRepository, xRound: xRoundRepository })
})

function makeSearches(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    query: `problem ${index}`,
    kind: XCategorySearchKind.PROBLEM,
    language: XContentLanguage.EN,
    status: XSearchStatus.DONE,
    resultsRead: 0,
    valid: 0,
  }))
}

function makeRequest(overrides: Partial<XCategoryRequest> = {}): XCategoryRequest {
  return {
    url: 'https://x.com/joe/status/500',
    publishedAt: '2026-12-20',
    text: '@joe which tool takes notes?',
    textPt: '@joe que ferramenta anota?',
    language: 'en',
    need: 'A note taker',
    metrics: { views: null, likes: 0, replies: 0, reposts: 0, bookmarks: null },
    metricsApproximate: false,
    ...overrides,
  }
}

function makePost(overrides: Partial<XCategoryPost> = {}): XCategoryPost {
  return {
    url: 'https://x.com/i/status/700',
    publishedAt: '2026-08-02',
    text: 'I lose half of the meeting taking notes',
    textPt: null,
    textTruncated: false,
    language: null,
    theme: null,
    opening: XOpening.SITUATION,
    format: XPostFormat.TEXT,
    metrics: { views: null, likes: 1, replies: 0, reposts: 0, bookmarks: null },
    metricsApproximate: false,
    ...overrides,
  }
}

function makeTerm(overrides: Partial<XCategoryTerm> = {}): XCategoryTerm {
  return {
    term: 'meeting notes',
    language: XContentLanguage.EN,
    quoteUrls: ['https://x.com/i/status/700'],
    ...overrides,
  }
}

function makePosts(count: number) {
  return Array.from({ length: count }, (_, index) =>
    makePost({ url: `https://x.com/i/status/${700 + index}` }),
  )
}

function makeSignals(count: number) {
  return Array.from({ length: count }, (_, index) =>
    makeXSignal({
      id: `s${index}`,
      origin: XSignalOrigin.CATEGORY,
      sourceUrl: `https://x.com/i/status/${900 + index}`,
      topic: 'notes',
    }),
  )
}

function makeTerms(count: number, language: XContentLanguage) {
  return Array.from({ length: count }, (_, index) =>
    makeTerm({ term: `${language} term ${index}`, language }),
  )
}

function makeDocument(overrides: Partial<XCategoryDocument> = {}): XCategoryDocument {
  return makeXCategoryDocument({
    collectedAt: '2026-12-27T10:00:00-03:00',
    searches: makeSearches(8),
    ...overrides,
  })
}

function save(data: XCategoryDocument) {
  return sut.execute({ projectId: project.id.toValue(), roundId: round.id.toValue(), data })
}

async function listIssues(overrides: Partial<XCategoryDocument>) {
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

describe('SaveXCategoryUseCase', () => {
  it('saves without third party handles and replaces on the next save', async () => {
    const first = await save(
      makeDocument({
        signals: [
          makeXSignal({
            id: 's1',
            origin: XSignalOrigin.CATEGORY,
            sourceUrl: 'https://x.com/joe/status/600',
            quote: 'ask @joe at joe@mail.com',
          }),
        ],
        requests: [makeRequest()],
      }),
    )
    const second = await save(makeDocument())

    const data = first.document.props.data as XCategoryDocument

    expect(first.wasCreated).toBe(true)
    expect(data.signals[0]).toMatchObject({
      sourceUrl: 'https://x.com/i/status/600',
      quote: 'ask @… at joe@mail.com',
    })
    expect(data.requests[0]).toMatchObject({
      url: 'https://x.com/i/status/500',
      text: '@… which tool takes notes?',
      textPt: '@… que ferramenta anota?',
    })
    expect(second.wasCreated).toBe(false)
    expect(xRoundRepository.documents).toHaveLength(1)
  })

  it('refuses complete without the eight searches and accepts it as partial', async () => {
    expect(await listIssues({ searches: makeSearches(7) })).toEqual(['status:INVALID_OPTION'])

    const { wasCreated } = await save(
      makeDocument({ status: XCollectionStatus.PARTIAL, searches: makeSearches(7) }),
    )

    expect(wasCreated).toBe(true)
  })

  it('saves posts and terms without author or third party handles', async () => {
    const { document } = await save(
      makeDocument({
        posts: [
          makePost({
            url: 'https://x.com/joe/status/700',
            text: '@joe I hate notes',
            textPt: '@joe odeio anotar',
          }),
        ],
        terms: [
          makeTerm({ term: '@joe notes', quoteUrls: ['https://x.com/joe/status/700'] }),
        ],
      }),
    )

    const data = document.props.data as XCategoryDocument

    expect(data.posts[0]).toMatchObject({
      url: 'https://x.com/i/status/700',
      text: '@… I hate notes',
      textPt: '@… odeio anotar',
    })
    expect(data.terms[0]).toMatchObject({
      term: '@… notes',
      quoteUrls: ['https://x.com/i/status/700'],
    })
  })

  it('accepts terms quoting posts, requests and signals of the document', async () => {
    const { wasCreated } = await save(
      makeDocument({
        posts: [makePost()],
        requests: [makeRequest()],
        signals: makeSignals(1),
        terms: [
          makeTerm({
            quoteUrls: [
              'https://x.com/i/status/700',
              'https://x.com/joe/status/500',
              'https://x.com/i/status/900',
            ],
          }),
        ],
      }),
    )

    expect(wasCreated).toBe(true)
  })

  it('accepts every list and text at its limit', async () => {
    const { wasCreated } = await save(
      makeDocument({
        searches: makeSearches(8),
        signals: makeSignals(120),
        posts: makePosts(40).map((post) => ({
          ...post,
          text: 'a'.repeat(400),
          textPt: 'a'.repeat(400),
        })),
        terms: [
          ...makeTerms(15, XContentLanguage.EN),
          ...makeTerms(14, XContentLanguage.PT),
          makeTerm({ term: 'a'.repeat(60), language: XContentLanguage.PT }),
        ],
      }),
    )

    expect(wasCreated).toBe(true)
  })

  it('refuses one search, signal, post and term above each limit', async () => {
    const issues = await listIssues({
      status: XCollectionStatus.PARTIAL,
      searches: makeSearches(9),
      signals: makeSignals(121),
      posts: makePosts(41),
      terms: [
        ...makeTerms(16, XContentLanguage.EN),
        makeTerm({ quoteUrls: [] }),
        makeTerm({
          term: 'a'.repeat(61),
          language: XContentLanguage.PT,
          quoteUrls: makePosts(4).map((post) => post.url),
        }),
      ],
    })

    expect(issues).toEqual([
      'searches:TOO_MANY_ITEMS',
      'signals:TOO_MANY_ITEMS',
      'posts:TOO_MANY_ITEMS',
      'terms:TOO_MANY_ITEMS',
      'terms[16].quoteUrls:REQUIRED',
      'terms[17].term:TOO_LONG',
      'terms[17].quoteUrls:TOO_MANY_ITEMS',
    ])
  })

  it('refuses invalid posts and terms in the right field', async () => {
    const issues = await listIssues({
      posts: [
        makePost(),
        makePost({
          text: 'a'.repeat(401),
          textPt: 'a'.repeat(401),
          theme: 'a'.repeat(121),
          opening: 'other words' as XOpening,
          format: 'reel' as XPostFormat,
        }),
      ],
      terms: [
        makeTerm(),
        makeTerm({ term: 'Meeting Notes' }),
        makeTerm({ term: 'ata', quoteUrls: ['https://x.com/i/status/999'] }),
      ],
    })

    expect(issues).toEqual([
      'posts[1].url:DUPLICATED_POST',
      'posts[1].text:TOO_LONG',
      'posts[1].textPt:TOO_LONG',
      'posts[1].theme:TOO_LONG',
      'posts[1].opening:INVALID_OPTION',
      'posts[1].format:INVALID_OPTION',
      'terms[1].term:DUPLICATED_NAME',
      'terms[2].quoteUrls[0]:UNKNOWN_REFERENCE',
    ])
  })

  it('refuses repeated, old and invalid requests', async () => {
    const issues = await listIssues({
      requests: [
        makeRequest(),
        makeRequest({ publishedAt: '2026-11-26', need: ' ' }),
        makeRequest({ url: 'https://x.com/joe' }),
      ],
    })

    expect(issues).toEqual([
      'requests[1].url:DUPLICATED_POST',
      'requests[1].publishedAt:INVALID_DATE',
      'requests[1].need:REQUIRED',
      'requests[2].url:INVALID_POST_URL',
    ])
  })

  it('refuses signals of another origin and the sixteenth topic of the round', async () => {
    xRoundRepository.documents.push(
      makeXRoundDocument({
        kind: XRoundDocumentKind.CREATORS,
        roundId: round.id,
        data: {
          ...makeXCreatorsDocument(),
          signals: Array.from({ length: 15 }, (_, index) =>
            makeXSignal({ topic: `topic ${index}` }),
          ),
        },
      }),
    )

    const error = await save(
      makeDocument({ signals: [makeXSignal({ id: 's1', topic: 'another' })] }),
    ).catch((rejection) => rejection)

    expect(error.fields).toMatchObject([
      { field: 'signals[0].origin', code: 'INVALID_OPTION' },
      { field: 'signals[0].topic', code: 'TOO_MANY_ITEMS' },
    ])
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
