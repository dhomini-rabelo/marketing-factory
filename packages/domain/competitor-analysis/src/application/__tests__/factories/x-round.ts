import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import {
  XCollectionStatus,
  XCompetitorData,
  XCompetitorDataProps,
  XCompetitorDocument,
  XCoverageStatus,
  XHandleSource,
  XProfileStatus,
  XSearchCheckStatus,
  XSearchMethod,
  XSearchOutcome,
  XSearchStatus,
  XSignal,
  XSignalKind,
  XSignalOrigin,
  XStageStatus,
  XVerification,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import { XRound, XRoundProps, XTool } from '@domain/competitor-analysis/enterprise/entities/x-round'
import {
  XCategoryDocument,
  XCreatorsDocument,
  XRoundDocument,
  XRoundDocumentData,
  XRoundDocumentKind,
  XRoundDocumentProps,
  XSynthesisDocument,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

const COLLECTED_AT = '2026-12-27T10:00:00-03:00'

export function makeXRound(overrides: Partial<XRoundProps> = {}): XRound {
  return XRound.create({
    projectId: createID(),
    tool: XTool.GROK_BOT,
    startedAt: '2026-12-26T09:00:00-03:00',
    note: null,
    expectedCompetitors: [],
    createdAt: new Date('2026-12-26T12:00:00.000Z'),
    ...overrides,
  })
}

export function makeXSignal(overrides: Partial<XSignal> = {}): XSignal {
  return {
    id: some.string(),
    origin: XSignalOrigin.REPLY,
    kind: XSignalKind.QUESTION,
    topic: some.name(),
    quote: some.string(),
    quotePt: null,
    language: 'en',
    date: '2026-12-01',
    sourceUrl: 'https://x.com/i/status/1',
    brandReplied: null,
    itemUrl: null,
    ...overrides,
  }
}

export function makeXCompetitorDocument(
  overrides: Partial<XCompetitorDocument> = {},
): XCompetitorDocument {
  const quarters = [
    { quarter: 1 as const, start: '2025-12-26', end: '2026-03-25' },
    { quarter: 2 as const, start: '2026-03-26', end: '2026-06-25' },
    { quarter: 3 as const, start: '2026-06-26', end: '2026-09-25' },
    { quarter: 4 as const, start: '2026-09-26', end: '2026-12-26' },
  ]

  return {
    collectedAt: COLLECTED_AT,
    status: XCollectionStatus.COMPLETE,
    profile: {
      status: XProfileStatus.FOUND,
      handle: 'acme',
      url: 'https://x.com/acme',
      handleSource: XHandleSource.OFFICIAL_SITE,
      handleEvidence: null,
      displayName: 'Acme',
      bio: null,
      website: null,
      joinedAt: '2021-03',
      followers: 1000,
      following: 10,
      totalPosts: 500,
      countsApproximate: false,
      verification: XVerification.NONE,
    },
    period: { start: '2025-12-26', end: '2026-12-26' },
    stages: {
      recent: XStageStatus.DONE,
      best: XStageStatus.DONE,
      inside: XStageStatus.DONE,
      conversations: XStageStatus.DONE,
      mentions: XStageStatus.DONE,
      reputation: XStageStatus.DONE,
      people: XStageStatus.DONE,
    },
    recent: {
      start: '2026-09-28',
      end: '2026-12-27',
      oldestPostRead: null,
      reachedLimit: false,
      wasInterrupted: false,
      isContinuous: true,
    },
    coverage: quarters.map((quarter) => ({
      ...quarter,
      query: `from:acme since:${quarter.start}`,
      method: XSearchMethod.TOP_TAB,
      resultsRead: 0,
      valid: 0,
      status: XCoverageStatus.CONFIRMED_EMPTY,
      reachedLimit: false,
    })),
    searchCheck: { status: XSearchCheckStatus.NOT_POSSIBLE, expected: 0, found: 0 },
    themes: [],
    posts: [],
    signals: [],
    mentions: [],
    mentionSearches: [],
    brandReplySearch: {
      query: 'from:acme filter:replies',
      status: XSearchStatus.DONE,
      resultsRead: 0,
      valid: 0,
      start: null,
      end: null,
      reachedLimit: false,
      outcome: XSearchOutcome.CONFIRMED_EMPTY,
    },
    events: [],
    positioning: { promise: null, audience: null, proof: null, difference: null },
    summary: [],
    representatives: [],
    representativeSearch: { queries: [], profilesOpened: 0 },
    limits: { postsSeen: 0, notes: null, missing: [] },
    ...overrides,
  }
}

export function makeXCompetitorData(
  overrides: Partial<XCompetitorDataProps> = {},
): XCompetitorData {
  const name = overrides.name ?? some.name()

  return XCompetitorData.create({
    roundId: createID(),
    name,
    normalizedName: name.trim().toLowerCase(),
    data: makeXCompetitorDocument(),
    savedAt: new Date('2026-12-27T13:00:00.000Z'),
    ...overrides,
  })
}

export function makeXCreatorsDocument(
  overrides: Partial<XCreatorsDocument> = {},
): XCreatorsDocument {
  return {
    collectedAt: COLLECTED_AT,
    status: XCollectionStatus.COMPLETE,
    searches: [],
    creators: [],
    signals: [],
    summary: [],
    approachNotes: [],
    outOfFilter: [],
    limits: { postsSeen: 0, notes: null, missing: [] },
    ...overrides,
  }
}

type NonNullFields<Item> = { [Key in keyof Item]: NonNullable<Item[Key]> }

type CompleteCategory = Omit<XCategoryDocument, 'posts' | 'terms'> & {
  posts: NonNullable<XCategoryDocument['posts']>
  terms: NonNullable<XCategoryDocument['terms']>
}

type CompleteSynthesis = Omit<
  XSynthesisDocument,
  'conclusions' | 'publicQuotes' | 'gaps' | 'saturated'
> & {
  conclusions: NonNullFields<XSynthesisDocument['conclusions'][number]>[]
  publicQuotes: string[]
  gaps: NonNullFields<XSynthesisDocument['gaps'][number]>[]
  saturated: NonNullable<XSynthesisDocument['saturated']>
}

export function makeXCategoryDocument(
  overrides: Partial<CompleteCategory> = {},
): CompleteCategory {
  return {
    collectedAt: COLLECTED_AT,
    status: XCollectionStatus.COMPLETE,
    searches: [],
    signals: [],
    posts: [],
    terms: [],
    requests: [],
    limits: { postsSeen: 0, notes: null, missing: [] },
    ...overrides,
  }
}

export function makeXSynthesisDocument(
  overrides: Partial<CompleteSynthesis> = {},
): CompleteSynthesis {
  return {
    writtenAt: COLLECTED_AT,
    conclusions: [],
    promiseGap: null,
    gaps: [],
    publicQuotes: [],
    saturated: [],
    ...overrides,
  }
}

export function makeXRoundDocument<Kind extends XRoundDocumentKind>(input: {
  kind: Kind
  roundId?: XRoundDocumentProps['roundId']
  data?: XRoundDocumentData[Kind]
  savedAt?: Date
}): XRoundDocument {
  const makeDefaultData = {
    [XRoundDocumentKind.CREATORS]: makeXCreatorsDocument,
    [XRoundDocumentKind.CATEGORY]: makeXCategoryDocument,
    [XRoundDocumentKind.SYNTHESIS]: makeXSynthesisDocument,
  }

  return XRoundDocument.create({
    roundId: input.roundId ?? createID(),
    kind: input.kind,
    data: input.data ?? makeDefaultData[input.kind](),
    savedAt: input.savedAt ?? new Date('2026-12-27T14:00:00.000Z'),
  } as XRoundDocumentProps)
}
