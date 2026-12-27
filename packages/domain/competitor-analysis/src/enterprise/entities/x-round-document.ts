import { Entity, ID } from '@domain/base'
import type {
  XCollectionStatus,
  XLimits,
  XMetrics,
  XPost,
  XSearchStatus,
  XSignal,
  XSummaryItem,
  XVideo,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

export enum XRoundDocumentKind {
  CREATORS = 'creators',
  CATEGORY = 'category',
  SYNTHESIS = 'synthesis',
}

export enum XContentLanguage {
  PT = 'pt',
  EN = 'en',
}

export enum XCreatorType {
  AI_CURATOR = 'ai_curator',
  EDUCATOR = 'educator',
  PRODUCTIVITY = 'productivity',
  DEVELOPER = 'developer',
  FOUNDER = 'founder',
  REVIEWER = 'reviewer',
  SALES_MARKETING = 'sales_marketing',
  OTHER = 'other',
}

export enum XVideoApproach {
  TUTORIAL = 'tutorial',
  REVIEW = 'review',
  COMPARISON = 'comparison',
  TOOL_LIST = 'tool_list',
  NEWS = 'news',
  DEMO = 'demo',
  OPINION = 'opinion',
  OTHER = 'other',
}

export enum XDisclosure {
  DECLARED = 'declared',
  NOT_DECLARED = 'not_declared',
  UNCLEAR = 'unclear',
}

export enum XCategorySearchKind {
  PROBLEM = 'problem',
  RECENT_REQUEST = 'recent_request',
}

export enum XGapStrength {
  STRONG = 'strong',
  MEDIUM = 'medium',
  WEAK = 'weak',
}

export enum XConclusionChapter {
  MENTIONS = 'mentions',
  PEOPLE = 'people',
  POSTS = 'posts',
  CATEGORY = 'category',
  MOMENTS = 'moments',
  CREATORS = 'creators',
  GAPS = 'gaps',
}

export enum XCertainty {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export enum XEvidenceKind {
  POST = 'post',
  PERSON_POST = 'person_post',
  CATEGORY_POST = 'category_post',
  VIDEO = 'video',
  MENTION = 'mention',
  SIGNAL = 'signal',
  INDICATOR = 'indicator',
}

export enum XSignalDocumentSource {
  COMPETITOR = 'competitor',
  CREATORS = 'creators',
  CATEGORY = 'category',
}

export type XCreatorSearch = {
  query: string
  half: 1 | 2
  status: XSearchStatus
  resultsRead: number
  valid: number
}

export type XCreatorVideo = Pick<
  XPost,
  | 'url'
  | 'publishedAt'
  | 'text'
  | 'textPt'
  | 'textTruncated'
  | 'metrics'
  | 'metricsApproximate'
  | 'opened'
  | 'repliesRead'
> & {
  durationSeconds: number | null
  tools: string[]
  approach: XVideoApproach
  disclosure: XDisclosure
  disclosureEvidence: string | null
  hasAffiliateLink: boolean | null
  video: XVideo | null
}

export type XCreator = {
  handle: string
  profileUrl: string
  name: string | null
  bio: string | null
  followers: number | null
  followersApproximate: boolean
  language: XContentLanguage
  type: XCreatorType
  typeReason: string
  angle: string | null
  videos: XCreatorVideo[]
}

export type XApproachNote = {
  approach: XVideoApproach
  howItIsMade: string
}

export type XOutOfFilterPost = {
  url: string
  publishedAt: string
  text: string
  reason: string
  metrics: XMetrics
  metricsApproximate: boolean
}

export type XCreatorsDocument = {
  collectedAt: string
  status: XCollectionStatus
  searches: XCreatorSearch[]
  creators: XCreator[]
  signals: XSignal[]
  summary: XSummaryItem[]
  approachNotes: XApproachNote[]
  outOfFilter: XOutOfFilterPost[]
  limits: XLimits
}

export type XCategorySearch = {
  query: string
  kind: XCategorySearchKind
  language: XContentLanguage
  status: XSearchStatus
  resultsRead: number
  valid: number
}

export type XCategoryRequest = {
  url: string
  publishedAt: string
  text: string
  textPt: string | null
  language: string | null
  need: string
  metrics: XMetrics
  metricsApproximate: boolean
}

export type XCategoryPost = Pick<
  XPost,
  | 'url'
  | 'publishedAt'
  | 'text'
  | 'textPt'
  | 'textTruncated'
  | 'language'
  | 'theme'
  | 'opening'
  | 'format'
  | 'metrics'
  | 'metricsApproximate'
>

export type XCategoryTerm = {
  term: string
  language: XContentLanguage
  quoteUrls: string[]
}

export type XCategoryDocument = {
  collectedAt: string
  status: XCollectionStatus
  searches: XCategorySearch[]
  signals: XSignal[]
  posts: XCategoryPost[] | null
  terms: XCategoryTerm[] | null
  requests: XCategoryRequest[]
  limits: XLimits
}

export type XEvidence =
  | {
      kind:
        | XEvidenceKind.POST
        | XEvidenceKind.PERSON_POST
        | XEvidenceKind.CATEGORY_POST
        | XEvidenceKind.VIDEO
        | XEvidenceKind.MENTION
      url: string
    }
  | {
      kind: XEvidenceKind.SIGNAL
      source: XSignalDocumentSource
      competitor: string | null
      id: string
    }
  | { kind: XEvidenceKind.INDICATOR; key: string }

export type XConclusion = {
  chapter: XConclusionChapter | null
  title: string
  support: string
  certainty: XCertainty | null
  certaintyReason: string | null
  limit: string
  evidence: XEvidence[]
}

export type XGap = {
  title: string
  why: string
  strength: XGapStrength
  couldBeWrong: string | null
  evidence: XEvidence[]
}

export type XSaturatedItem = {
  title: string
  why: string
  evidence: XEvidence[]
}

export type XSynthesisDocument = {
  writtenAt: string
  conclusions: XConclusion[]
  publicQuotes: string[] | null
  promiseGap: string | null
  gaps: XGap[]
  saturated: XSaturatedItem[] | null
}

export type XRoundDocumentData = {
  [XRoundDocumentKind.CREATORS]: XCreatorsDocument
  [XRoundDocumentKind.CATEGORY]: XCategoryDocument
  [XRoundDocumentKind.SYNTHESIS]: XSynthesisDocument
}

export type XRoundDocumentProps = {
  [Kind in XRoundDocumentKind]: {
    roundId: ID
    kind: Kind
    data: XRoundDocumentData[Kind]
    savedAt: Date
  }
}[XRoundDocumentKind]

export class XRoundDocument extends Entity<XRoundDocumentProps> {
  static create(props: XRoundDocumentProps) {
    return new XRoundDocument(props)
  }

  static reference(id: ID, props: XRoundDocumentProps) {
    return new XRoundDocument(props, id)
  }
}

export function findXRoundDocument<Kind extends XRoundDocumentKind>(
  documents: XRoundDocument[],
  kind: Kind,
): { data: XRoundDocumentData[Kind]; savedAt: Date } | null {
  const document = documents.find((item) => item.props.kind === kind)

  if (!document) {
    return null
  }

  return {
    data: document.props.data as XRoundDocumentData[Kind],
    savedAt: document.props.savedAt,
  }
}
