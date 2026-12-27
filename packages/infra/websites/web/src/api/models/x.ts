import type { XCompetitorDocument } from './x-competitor'
import type { XPostIndicator, XIndicator } from './x-indicators'
import type {
  XCategoryDocument,
  XCreatorsDocument,
  XSynthesisDocument,
} from './x-round-document'

export enum XTool {
  GROK_BOT = 'grok-bot',
  CLAUDE_CODE = 'claude-code',
  EXAMPLE = 'example',
}

export enum XRoundStatus {
  COMPLETE = 'complete',
  PARTIAL = 'partial',
}

export enum XStage {
  RECENT = 'recent',
  BEST = 'best',
  INSIDE = 'inside',
  CONVERSATIONS = 'conversations',
  MENTIONS = 'mentions',
  REPUTATION = 'reputation',
  PEOPLE = 'people',
}

export enum XStageStatus {
  DONE = 'done',
  INTERRUPTED = 'interrupted',
  NOT_STARTED = 'not_started',
}

export enum XMissingReason {
  NOT_SAVED = 'not_saved',
  PARTIAL = 'partial',
}

export type XQuarter = {
  quarter: number
  start: string
  end: string
}

export type XPeriod = {
  start: string
  end: string
  quarters: XQuarter[]
}

export type XExpectedCompetitor = {
  name: string
  normalizedName: string
}

export type XMissingCompetitor = {
  name: string
  reason: XMissingReason
  stages: Record<XStage, XStageStatus> | null
}

export type XRoundMissing = {
  competitors: XMissingCompetitor[]
  creators: XMissingReason | null
  category: XMissingReason | null
  synthesis: XMissingReason.NOT_SAVED | null
}

export type XRoundSummary = {
  id: string
  tool: XTool
  note: string | null
  status: XRoundStatus
  startedAt: string
  createdAt: string
  period: XPeriod
  expectedCompetitors: XExpectedCompetitor[]
  expectedCompetitorsCount: number
  savedCompetitorsCount: number
  signalTopics: string[]
  missing: XRoundMissing
  staleSynthesis: boolean
}

export type XCompetitor = XCompetitorDocument & {
  name: string
}

export type XRound = XRoundSummary & {
  competitors: XCompetitor[]
  creators: XCreatorsDocument | null
  category: XCategoryDocument | null
  synthesis: XSynthesisDocument | null
}

export enum XMentionGroup {
  COMPLAINTS = 'complaints',
  SWITCHES = 'switches',
  COMPARISONS = 'comparisons',
  REQUESTS = 'requests',
  PRAISE = 'praise',
  ONLY_MENTIONS = 'only_mentions',
}

export type XMentionIndicator = {
  competitor: string
  url: string
  group: XMentionGroup
}

export type XIndicators = {
  roundId: string
  previousRoundId: string | null
  indicators: XIndicator[]
  posts: XPostIndicator[]
  mentions: XMentionIndicator[]
}
