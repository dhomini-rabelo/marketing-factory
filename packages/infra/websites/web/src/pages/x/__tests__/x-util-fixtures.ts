import {
  XCertainty,
  type XConclusion,
  XConclusionChapter,
  type XSynthesisDocument,
} from '@/api/models/x-round-document'
import {
  type XRound,
  type XRoundSummary,
  XMissingReason,
  XRoundStatus,
  XStage,
  XStageStatus,
  XTool,
} from '@/api/models/x'
import type { XCompetitor } from '@/api/models/x'
import { type XIndicator, XIndicatorUnit } from '@/api/models/x-indicators'

export const COMPETITOR_NAMES = ['tl;dv', 'Fathom', 'Otter', 'Fireflies', 'Grain', 'Avoma']

export function buildIndicator(overrides: Partial<XIndicator> = {}): XIndicator {
  return {
    key: 'all/yield',
    value: 10,
    unit: XIndicatorUnit.COUNT,
    sample: 20,
    note: null,
    previous: null,
    ...overrides,
  }
}

export function buildStages(
  status: XStageStatus,
  overrides: Partial<Record<XStage, XStageStatus>> = {},
) {
  const stages = Object.fromEntries(Object.values(XStage).map((stage) => [stage, status]))
  return { ...stages, ...overrides } as Record<XStage, XStageStatus>
}

export function buildCompetitor(overrides: Partial<XCompetitor> = {}): XCompetitor {
  return {
    name: COMPETITOR_NAMES[0],
    collectedAt: '2026-12-01T12:00:00.000Z',
    stages: buildStages(XStageStatus.DONE),
    coverage: [],
    mentionSearches: [],
    posts: [],
    mentions: [],
    representatives: [],
    signals: [],
    summary: [],
    themes: [],
    events: [],
    brandReplySearch: null,
    period: { start: '2025-12-02', end: '2026-12-01' },
    recent: {
      start: null,
      end: null,
      oldestPostRead: null,
      reachedLimit: false,
      wasInterrupted: false,
      isContinuous: true,
    },
    representativeSearch: { queries: [], profilesOpened: 0 },
    limits: { postsSeen: 0, notes: null, missing: [] },
    positioning: { promise: null, audience: null, proof: null, difference: null },
    ...overrides,
    profile: {
      url: null,
      website: null,
      joinedAt: null,
      followers: null,
      following: null,
      totalPosts: null,
      countsApproximate: false,
      handleSource: null,
      handleEvidence: null,
      ...overrides.profile,
    },
  } as XCompetitor
}

export function buildSummary(overrides: Partial<XRoundSummary> = {}): XRoundSummary {
  return {
    id: 'round-1',
    tool: XTool.GROK_BOT,
    note: null,
    status: XRoundStatus.PARTIAL,
    startedAt: '2026-12-01T12:00:00.000Z',
    createdAt: '2026-12-01T12:00:00.000Z',
    period: { start: '2025-12-01', end: '2026-12-01', quarters: [] },
    expectedCompetitors: COMPETITOR_NAMES.map((name) => ({
      name,
      normalizedName: name.toLowerCase(),
    })),
    expectedCompetitorsCount: COMPETITOR_NAMES.length,
    savedCompetitorsCount: 0,
    signalTopics: [],
    missing: {
      competitors: listMissing(COMPETITOR_NAMES),
      creators: XMissingReason.NOT_SAVED,
      category: XMissingReason.NOT_SAVED,
      synthesis: XMissingReason.NOT_SAVED,
    },
    staleSynthesis: false,
    ...overrides,
  }
}

export function listMissing(names: string[]) {
  return names.map((name) => ({ name, reason: XMissingReason.NOT_SAVED, stages: null }))
}

export function buildRound(overrides: Partial<XRound> = {}): XRound {
  return {
    ...buildSummary(),
    competitors: [],
    creators: null,
    category: null,
    synthesis: null,
    ...overrides,
  }
}

export const HEADLINE_CONCLUSION: XConclusion = {
  title: 'Conclusão do alto do capítulo',
  support: 'Apoio do alto',
  chapter: XConclusionChapter.POSTS,
  certainty: XCertainty.MEDIUM,
  certaintyReason: 'Amostra pequena',
  limit: 'Limite do alto',
  evidence: [],
}

export function buildSynthesis(overrides: Partial<XSynthesisDocument> = {}): XSynthesisDocument {
  return {
    writtenAt: '2026-12-20T12:00:00.000Z',
    conclusions: [],
    publicQuotes: [],
    promiseGap: null,
    gaps: [],
    saturated: [],
    ...overrides,
  }
}
