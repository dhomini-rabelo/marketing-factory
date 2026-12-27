import { Entity, ID } from '@domain/base'

export enum XCollectionStatus {
  COMPLETE = 'complete',
  PARTIAL = 'partial',
}

export enum XProfileStatus {
  FOUND = 'found',
  NOT_FOUND = 'not_found',
  UNAVAILABLE = 'unavailable',
}

export enum XHandleSource {
  OFFICIAL_SITE = 'official_site',
  X_SEARCH = 'x_search',
  USER = 'user',
}

export enum XVerification {
  NONE = 'none',
  BLUE = 'blue',
  GOLD = 'gold',
  GREY = 'grey',
  UNKNOWN = 'unknown',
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

export enum XSearchMethod {
  TOP_TAB = 'top_tab',
  LATEST_MIN_LIKES = 'latest_min_likes',
  ADVANCED_FORM = 'advanced_form',
  PROFILE_SCROLL = 'profile_scroll',
}

export enum XCoverageStatus {
  DONE = 'done',
  CONFIRMED_EMPTY = 'confirmed_empty',
  UNAVAILABLE = 'unavailable',
  INTERRUPTED = 'interrupted',
  NOT_STARTED = 'not_started',
}

export enum XSearchCheckStatus {
  PASSED = 'passed',
  FAILED = 'failed',
  NOT_POSSIBLE = 'not_possible',
}

export enum XSearchStatus {
  DONE = 'done',
  INTERRUPTED = 'interrupted',
}

export enum XPostSource {
  RECENT = 'recent',
  SEARCH = 'search',
  PINNED = 'pinned',
  REPLY = 'reply',
}

export enum XPostFormat {
  TEXT = 'text',
  IMAGE = 'image',
  GIF = 'gif',
  VIDEO = 'video',
  POLL = 'poll',
  ARTICLE = 'article',
  OTHER = 'other',
}

export enum XOpening {
  SITUATION = 'situation',
  DEMO = 'demo',
  ANNOUNCEMENT = 'announcement',
  NUMBER = 'number',
  OPINION = 'opinion',
  QUESTION = 'question',
  OTHER = 'other',
}

export enum XCtaType {
  TRIAL = 'trial',
  GUIDE = 'guide',
  DEMO_REQUEST = 'demo_request',
  REPLY = 'reply',
  NONE = 'none',
  OTHER = 'other',
}

export enum XLinkDestination {
  HOME = 'home',
  GUIDE = 'guide',
  TRIAL = 'trial',
  DEMO_REQUEST = 'demo_request',
  PRICING = 'pricing',
  OTHER = 'other',
}

export enum XLinkPlacement {
  POST = 'post',
  FIRST_REPLY = 'first_reply',
}

export enum XVideoWatched {
  FULL = 'full',
  PARTIAL = 'partial',
  NOT_WATCHED = 'not_watched',
}

export enum XSignalOrigin {
  REPLY = 'reply',
  MENTION = 'mention',
  CATEGORY = 'category',
  CREATOR_VIDEO = 'creator_video',
}

export enum XSignalKind {
  QUESTION = 'question',
  COMPLAINT = 'complaint',
  OBJECTION = 'objection',
  REQUEST = 'request',
  PRAISE = 'praise',
}

export enum XMentionStance {
  PRAISE = 'praise',
  CRITICISM = 'criticism',
  COMPARISON = 'comparison',
  NEUTRAL = 'neutral',
}

export enum XAffiliationEvidenceType {
  BIO = 'bio',
  AFFILIATE_BADGE = 'affiliate_badge',
  COMPANY_POST = 'company_post',
}

export enum XRepresentativeSource {
  READ_POSTS = 'read_posts',
  AFFILIATES = 'affiliates',
  PEOPLE_SEARCH = 'people_search',
  MENTION = 'mention',
  COMPANY_REPLY = 'company_reply',
}

export enum XMentionSearchPurpose {
  HANDLE = 'handle',
  BRAND = 'brand',
  COMPARISON = 'comparison',
  COMPLAINT = 'complaint',
  SWITCH = 'switch',
  PORTUGUESE = 'portuguese',
}

export enum XSearchOutcome {
  FOUND = 'found',
  CONFIRMED_EMPTY = 'confirmed_empty',
  OPERATOR_FAILED = 'operator_failed',
}

export enum XSpeakerInterest {
  AD = 'ad',
  AFFILIATE = 'affiliate',
  VENDOR = 'vendor',
  NONE_DECLARED = 'none_declared',
}

export enum XSpeakerRelation {
  CUSTOMER = 'customer',
  FORMER_CUSTOMER = 'former_customer',
  EVALUATING = 'evaluating',
  UNKNOWN = 'unknown',
}

export enum XSwitchStatus {
  SWITCHED = 'switched',
  THREATENS = 'threatens',
}

export enum XBrandResponseStatus {
  REPLIED = 'replied',
  NONE_PUBLIC = 'none_public',
  NOT_CHECKED = 'not_checked',
  UNAVAILABLE = 'unavailable',
}

export enum XBrandResponseAuthor {
  COMPANY = 'company',
  PERSON = 'person',
}

export enum XEventKind {
  LAUNCH = 'launch',
  INCIDENT = 'incident',
  CAMPAIGN = 'campaign',
  OTHER = 'other',
}

export enum XRoleType {
  FOUNDER = 'founder',
  EXECUTIVE = 'executive',
  PRODUCT = 'product',
  MARKETING = 'marketing',
  SALES = 'sales',
  OTHER = 'other',
}

export enum XPersonPostSource {
  RECENT = 'recent',
  SEARCH = 'search',
}

export enum XPersonPostAbout {
  COMPANY = 'company',
  PRODUCT = 'product',
  MARKET = 'market',
  OTHER = 'other',
}

export type XLimits = {
  postsSeen: number
  notes: string | null
  missing: { field: string; reason: string }[]
}

export type XMetrics = {
  views: number | null
  likes: number | null
  replies: number | null
  reposts: number | null
  bookmarks: number | null
}

export type XVideo = {
  watched: XVideoWatched
  firstScene: string | null
  firstLine: string | null
  beats: { second: number; shows: string }[]
  productAppears: boolean | null
  productAtSecond: number | null
  captions: boolean | null
  person: boolean | null
  finalCta: string | null
}

export type XSignal = {
  id: string
  origin: XSignalOrigin
  kind: XSignalKind
  topic: string
  quote: string
  quotePt: string | null
  language: string | null
  date: string | null
  sourceUrl: string
  brandReplied: boolean | null
  itemUrl: string | null
}

export type XSummaryItem = {
  claim: string
  evidenceUrls: string[]
  useForUs: string | null
}

export type XProfile = {
  status: XProfileStatus
  handle: string | null
  url: string | null
  handleSource: XHandleSource | null
  handleEvidence: string | null
  displayName: string | null
  bio: string | null
  website: string | null
  joinedAt: string | null
  followers: number | null
  following: number | null
  totalPosts: number | null
  countsApproximate: boolean
  verification: XVerification
}

export type XDateRange = {
  start: string
  end: string
}

export type XStages = Record<XStage, XStageStatus>

export type XRecentReading = {
  start: string | null
  end: string | null
  oldestPostRead: string | null
  reachedLimit: boolean
  wasInterrupted: boolean
  isContinuous: boolean
}

export type XQuarterNumber = 1 | 2 | 3 | 4

export type XCoverage = XDateRange & {
  quarter: XQuarterNumber
  query: string | null
  method: XSearchMethod | null
  resultsRead: number
  valid: number
  status: XCoverageStatus
  reachedLimit: boolean
}

export type XSearchCheck = {
  status: XSearchCheckStatus
  expected: number
  found: number
}

export type XTheme = {
  name: string
  description: string
}

export type XLink = {
  url: string
  destination: XLinkDestination | null
  placement: XLinkPlacement
  offer: string | null
}

export type XReplyTo = {
  url: string
  text: string | null
  textPt: string | null
  publishedAt: string | null
}

export type XPost = {
  url: string
  publishedAt: string
  source: XPostSource
  text: string
  textPt: string | null
  textTruncated: boolean
  language: string | null
  format: XPostFormat
  isThread: boolean
  threadLength: number | null
  videoDurationSeconds: number | null
  theme: string | null
  opening: XOpening
  ctaType: XCtaType
  cta: string | null
  links: XLink[]
  mentionedCompetitors: string[]
  isPinned: boolean
  isRepost: boolean
  metrics: XMetrics
  metricsApproximate: boolean
  opened: boolean
  repliesRead: number
  imageText: string | null
  structure: string | null
  promise: string | null
  whyItWorked: string | null
  video: XVideo | null
  isReply: boolean | null
  replyTo: XReplyTo | null
}

export type XSpeaker = {
  interest: XSpeakerInterest
  relation: XSpeakerRelation
  evidence: string | null
}

export type XSwitch = {
  from: string
  to: string | null
  reason: string | null
  status: XSwitchStatus
}

export type XBrandResponse = {
  status: XBrandResponseStatus
  by: XBrandResponseAuthor | null
  date: string | null
  url: string | null
  text: string | null
  textPt: string | null
}

export type XMention = {
  url: string
  publishedAt: string
  text: string
  textPt: string | null
  language: string | null
  stance: XMentionStance
  rivals: string[]
  metrics: XMetrics
  metricsApproximate: boolean
  speaker: XSpeaker | null
  switch: XSwitch | null
  brandResponse: XBrandResponse | null
  eventId: string | null
}

export type XMentionSearch = {
  query: string
  status: XSearchStatus
  resultsRead: number
  valid: number
  purpose: XMentionSearchPurpose | null
  start: string | null
  end: string | null
  reachedLimit: boolean | null
  outcome: XSearchOutcome | null
}

export type XBrandReplySearch = Omit<XMentionSearch, 'purpose'>

export type XEvent = {
  id: string
  kind: XEventKind
  date: string
  title: string
  evidenceUrls: string[]
}

export type XPositioningClaim = {
  text: string
  evidenceUrls: string[]
}

export type XPositioning = {
  promise: XPositioningClaim | null
  audience: XPositioningClaim | null
  proof: XPositioningClaim | null
  difference: XPositioningClaim | null
}

export type XRepresentativePost = Pick<
  XPost,
  | 'url'
  | 'publishedAt'
  | 'text'
  | 'textTruncated'
  | 'format'
  | 'metrics'
  | 'metricsApproximate'
> & {
  source: XPersonPostSource | null
  about: XPersonPostAbout | null
  textPt: string | null
  theme: string | null
  opening: XOpening | null
  language: string | null
  isThread: boolean | null
  video: XVideo | null
  opened: boolean | null
  repliesRead: number | null
  whyItWorked: string | null
}

export type XPersonReading = {
  start: string
  end: string
  originalsRead: number
  reachedLimit: boolean
  isContinuous: boolean
}

export type XRepresentative = {
  handle: string
  name: string
  url: string
  role: string | null
  followers: number | null
  followersApproximate: boolean
  mainTopic: string | null
  evidenceType: XAffiliationEvidenceType
  evidence: string
  evidenceUrl: string | null
  foundVia: XRepresentativeSource
  roleType: XRoleType | null
  reading: XPersonReading | null
  posts: XRepresentativePost[]
}

export type XRepresentativeSearch = {
  queries: string[]
  profilesOpened: number
}

export type XCompetitorDocument = {
  collectedAt: string
  status: XCollectionStatus
  profile: XProfile
  period: XDateRange
  stages: XStages
  recent: XRecentReading
  coverage: XCoverage[]
  searchCheck: XSearchCheck
  themes: XTheme[]
  posts: XPost[]
  signals: XSignal[]
  mentions: XMention[]
  mentionSearches: XMentionSearch[]
  brandReplySearch: XBrandReplySearch | null
  events: XEvent[]
  positioning: XPositioning
  summary: XSummaryItem[]
  representatives: XRepresentative[]
  representativeSearch: XRepresentativeSearch
  limits: XLimits
}

export interface XCompetitorDataProps {
  roundId: ID
  name: string
  normalizedName: string
  data: XCompetitorDocument
  savedAt: Date
}

export class XCompetitorData extends Entity<XCompetitorDataProps> {
  static create(props: XCompetitorDataProps) {
    return new XCompetitorData(props)
  }

  static reference(id: ID, props: XCompetitorDataProps) {
    return new XCompetitorData(props, id)
  }
}
