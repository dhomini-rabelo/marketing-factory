import { ID } from '@domain/base'
import type { InstagramExternalMarket } from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

export enum InstagramAnswerState {
  ANSWERED = 'answered',
  PARTIAL = 'partial',
  UNANSWERED = 'unanswered',
}

export enum InstagramCertaintyLevel {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export interface InstagramAnswerText {
  market: InstagramExternalMarket
  text: string
}

export interface InstagramCertainty {
  level: InstagramCertaintyLevel
  reason: string
}

export interface InstagramCommentSource {
  postCode: string
  number: number
}

export interface InstagramSources {
  posts: string[]
  facts: string[]
  creators: string[]
  profiles: string[]
  comments: InstagramCommentSource[]
}

export interface InstagramCount {
  id: string
  group: string[]
  total: string[]
}

export interface InstagramPattern {
  title: string
  detail: string | null
  postCodes: string[]
  countId: string | null
}

export type InstagramTableRowSource =
  | { post: string }
  | { fact: string }
  | { creator: string }
  | { profile: string }

export type InstagramQuoteSource = { post: string } | { fact: string }

interface InstagramVisualBase {
  title: string
  note: string | null
}

export interface InstagramTableVisual extends InstagramVisualBase {
  kind: 'table'
  columns: { label: string; width: number | null }[]
  rows: { id: string; cells: string[]; source: InstagramTableRowSource | null }[]
}

export interface InstagramBarsVisual extends InstagramVisualBase {
  kind: 'bars'
  sample: string
  bars: { label: string; value: number; display: string; note: string | null }[]
}

export interface InstagramComparisonSide {
  label: string
  entries: { tag: string | null; title: string; detail: string }[]
}

export interface InstagramComparisonVisual extends InstagramVisualBase {
  kind: 'comparison'
  sides: [InstagramComparisonSide, InstagramComparisonSide]
}

export interface InstagramQuote {
  id: string
  source: InstagramQuoteSource
  text: string | null
  translation: string | null
  context: string
}

export interface InstagramQuotesVisual extends InstagramVisualBase {
  kind: 'quotes'
  quotes: InstagramQuote[]
}

export interface InstagramVideosVisual extends InstagramVisualBase {
  kind: 'videos'
  postCodes: string[]
}

export type InstagramVisual =
  | InstagramTableVisual
  | InstagramBarsVisual
  | InstagramComparisonVisual
  | InstagramQuotesVisual
  | InstagramVideosVisual

export interface InstagramUnansweredItem {
  item: string
  reason: string
  step: 1 | 2 | null
}

export interface InstagramAnswer {
  collectionId: ID
  questionId: string
  updatedAt: Date
  state: InstagramAnswerState
  answers: InstagramAnswerText[]
  shortAnswer: string | null
  certainty: InstagramCertainty | null
  sources: InstagramSources
  counts: InstagramCount[]
  patterns: InstagramPattern[]
  visuals: InstagramVisual[]
  unanswered: InstagramUnansweredItem[]
}
