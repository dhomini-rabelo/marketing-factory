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
  XSearchStatus,
  XSignalOrigin,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import {
  XCategoryDocument,
  XCategoryRequest,
  XCategorySearchKind,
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

function makeDocument(overrides: Partial<XCategoryDocument> = {}): XCategoryDocument {
  return makeXCategoryDocument({
    collectedAt: '2026-12-27T10:00:00-03:00',
    searches: makeSearches(6),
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

  it('refuses complete without the six searches and accepts it as partial', async () => {
    expect(await listIssues({ searches: makeSearches(5) })).toEqual(['status:INVALID_OPTION'])

    const { wasCreated } = await save(
      makeDocument({ status: XCollectionStatus.PARTIAL, searches: makeSearches(5) }),
    )

    expect(wasCreated).toBe(true)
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
