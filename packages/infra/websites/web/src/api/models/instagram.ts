export enum InstagramTopic {
  AI_MEETING_NOTES = 'ai-meeting-notes',
  MINUTES_AND_SUMMARY = 'minutes-and-summary',
  TRANSCRIPTION = 'transcription',
  MEETING_TOOL_COMPARISON = 'meeting-tool-comparison',
  AI_RECORDERS = 'ai-recorders',
  RECORDING_PRIVACY = 'recording-privacy',
  UNPRODUCTIVE_MEETINGS = 'unproductive-meetings',
  CORPORATE_HUMOR = 'corporate-humor',
  REMOTE_WORK = 'remote-work',
  TIME_MANAGEMENT = 'time-management',
  MEETING_COMMUNICATION = 'meeting-communication',
  FOREIGN_LANGUAGE_MEETINGS = 'foreign-language-meetings',
  AI_TOOLS = 'ai-tools',
  CHATGPT_AT_WORK = 'chatgpt-at-work',
  AUTOMATION = 'automation',
  NOTION_AND_NOTES = 'notion-and-notes',
  MEET_ZOOM_TEAMS = 'meet-zoom-teams',
  SALES = 'sales',
  RECRUITING = 'recruiting',
  LEADERSHIP = 'leadership',
  PROJECT_MANAGEMENT = 'project-management',
  CUSTOMER_SUCCESS = 'customer-success',
  CONSULTANTS_FREELANCERS = 'consultants-freelancers',
  CLASSES_AND_STUDIES = 'classes-and-studies',
}

export enum InstagramLanguage {
  PORTUGUESE = 'pt',
  ENGLISH = 'en',
  OTHER = 'other',
}

export enum InstagramAccountType {
  BRAND = 'brand',
  CREATOR = 'creator',
  COMPANY = 'company',
}

export enum InstagramFormat {
  VIDEO = 'video',
  PHOTO = 'photo',
  CAROUSEL = 'carousel',
}

export enum InstagramPublishedAtSource {
  LINK_CODE = 'link-code',
  POST_PAGE = 'post-page',
}

export enum InstagramTimesNormalReason {
  VIDEO_TAB_NOT_READ = 'video-tab-not-read',
  NOT_IN_VIDEO_TAB = 'not-in-video-tab',
  VIDEO_TAB_VIEWS_NOT_MEASURED = 'video-tab-views-not-measured',
  FEWER_THAN_FIVE_OTHER_VIDEOS = 'fewer-than-5-other-videos',
  NORMAL_IS_ZERO = 'normal-is-zero',
  VIEWS_DIVERGE = 'views-diverge',
}

export enum InstagramTimesNormalMark {
  RECENT = 'recent',
  PINNED = 'pinned',
}

export enum InstagramViewsPerFollowerReason {
  PUBLIC_PAGE_VIEWS_NOT_MEASURED = 'public-page-views-not-measured',
  FOLLOWERS_NOT_MEASURED = 'followers-not-measured',
  FOLLOWERS_IS_ZERO = 'followers-is-zero',
}

export enum InstagramTypicalViewsReason {
  FEWER_THAN_FIVE_POSTS = 'fewer-than-5-posts',
  FEWER_THAN_FIVE_MEASURED_POSTS = 'fewer-than-5-measured-posts',
}

export enum InstagramTopicOrigin {
  HASHTAG = 'hashtag',
  VIDEO_TAB = 'video-tab',
  TAGGED = 'tagged',
  WEB_SEARCH = 'web-search',
}

export enum InstagramLinkOrigin {
  HASHTAG = 'hashtag',
  VIDEO_TAB = 'video-tab',
  TAGGED = 'tagged',
}

export enum InstagramSelectionReason {
  FIRST_VIDEOS_OF_HASHTAG = 'first-videos-of-hashtag',
  MOST_VIEWED_OF_CREATOR = 'most-viewed-of-creator',
  RECENT_OF_COMPETITOR = 'recent-of-competitor',
  TAGGED_COMPETITOR = 'tagged-competitor',
}

export enum InstagramHashtagStatus {
  APPROVED = 'approved',
  REJECTED = 'rejected',
  NOT_OPENED = 'not-opened',
}

export enum InstagramOpenedBy {
  GROK_LOGIN_READING = 'grok-login-reading',
  EXTERNAL_PAGES = 'external-pages',
}

export enum InstagramStepStatus {
  NOT_STARTED = 'not-started',
  HALF = 'half',
  DONE = 'done',
}

export enum InstagramCollectionStatus {
  COMPLETE = 'complete',
  PARTIAL = 'partial',
}

export enum InstagramCreatorArea {
  SALES = 'sales',
  PRODUCTIVITY = 'productivity',
  CAREER = 'career',
  TECHNOLOGY = 'technology',
  OTHER = 'other',
}

export enum InstagramCreatorFoundThroughKind {
  HASHTAG = 'hashtag',
  TAGGED = 'tagged',
  VIDEO_TAB = 'video-tab',
  WEB_SEARCH = 'web-search',
  EXTERNAL_LIST = 'external-list',
}

export enum InstagramCreatorConnectionKind {
  TAG = 'tag',
  JOINT_POST = 'joint-post',
  PAID_PARTNERSHIP = 'paid-partnership',
  COUPON = 'coupon',
  DECLARED_IN_BIO = 'declared-in-bio',
}

export enum InstagramCreatorFollowersOrigin {
  DELIVERY = 'delivery',
  PROFILE = 'profile',
  POST = 'post',
}

export enum InstagramCreatorVideoExclusion {
  CHOSEN_FROM_VIDEO_TAB = 'chosen-from-video-tab',
  NOT_FOUND_BY_HASHTAG_OR_TAGGED = 'not-found-by-hashtag-or-tagged',
}

export enum InstagramExternalPageKind {
  BRAND_SITE = 'brand-site',
  REVIEW = 'review',
  CONVERSATION = 'conversation',
  STUDY = 'study',
  NEWS = 'news',
  OFFICIAL_RULE = 'official-rule',
  CREATOR_LIST = 'creator-list',
  OTHER = 'other',
}

export enum InstagramExternalExcerptKind {
  QUOTE = 'quote',
  PARAPHRASE = 'paraphrase',
}

export enum InstagramExternalMarket {
  BRAZIL = 'brazil',
  ABROAD = 'abroad',
  BOTH = 'both',
}

export enum InstagramCommentKind {
  QUESTION = 'question',
  USAGE = 'usage',
  OBJECTION = 'objection',
  PRAISE = 'praise',
  JOKE_REACTION = 'joke-reaction',
  SPAM = 'spam',
}

export type InstagramCollectionSummary = {
  id: string
  startedAt: string
  openedBy: InstagramOpenedBy
  status: InstagramCollectionStatus
  isLatest: boolean
}

export type InstagramMissingPart = {
  part: string
  reason: string
}

export type InstagramStepProgress = {
  step: number
  status: InstagramStepStatus
  sessions: number
  missing: InstagramMissingPart[]
}

export type InstagramPageUsage = {
  used: number
  limit: number
}

export type InstagramCollectionProgress = {
  id: string
  startedAt: string
  status: InstagramCollectionStatus
  steps: InstagramStepProgress[]
  pages: {
    grok: InstagramPageUsage
    claudeInstagram: InstagramPageUsage
    external: InstagramPageUsage
  }
  posts: { total: number; discarded: number; partial: number; awaitingRead: number }
}

export type InstagramOpenedVideo = {
  author: string | null
  publishedAtText: string | null
  language: InstagramLanguage | null
  likesText: string | null
  commentsText: string | null
  matchesTopic: boolean | null
  reason: string | null
  caption: string | null
  likesReadAt: string | null
  commentsReadAt: string | null
}

export type InstagramLink = {
  origin: InstagramLinkOrigin
  source: string
  code: string
  position: number
  format: InstagramFormat
  videoTabViews: number | null
  videoTabViewsReason: string | null
  readAt: string
  openedVideo: InstagramOpenedVideo | null
}

export type InstagramProfile = {
  handle: string
  competitorId: string | null
  confirmationEvidence: string | null
  language: InstagramLanguage | null
  followers: number | null
  followersReadAt: string | null
  followersSource: string | null
  notMeasured: Record<string, string>
}

export type InstagramHashtag = {
  tag: string
  topic: InstagramTopic
  language: InstagramLanguage | null
  status: InstagramHashtagStatus
  reason: string | null
}

export type InstagramUnmeasuredEntry = {
  item: string
  reason: string
  step: number
  session: number
}

export type InstagramPostSelectionReason = {
  topic: InstagramTopic | null
  origin: InstagramLinkOrigin
  source: string
  reason: InstagramSelectionReason
}

export type InstagramSelectedPost = {
  code: string
  reasons: InstagramPostSelectionReason[]
}

export type InstagramCollectedLinks = {
  links: InstagramLink[]
  profiles: InstagramProfile[]
  hashtags: InstagramHashtag[]
  notMeasured: InstagramUnmeasuredEntry[]
  selected: InstagramSelectedPost[]
}

export type InstagramMeasuredNumber = {
  value: number | null
  readAt: string | null
  reason: string | null
}

export type InstagramSpeechSegment = {
  startSeconds: number
  endSeconds: number
  text: string
}

export type InstagramPostFacts = {
  likes: number | null
  comments: number | null
  durationSeconds: number | null
  firstSentence: string | null
  caption: string | null
  captionHashtags: string[] | null
  mentionedBrands: string[] | null
  screenText: string | null
  whatHappens: string | null
  ending: string | null
  speechLanguage: string | null
  asksForWordComment: boolean | null
  likesReadAt: string | null
  commentsReadAt: string | null
}

export enum InstagramTone {
  HUMOR = 'humor',
  DIDACTIC = 'didactic',
  COMMERCIAL = 'commercial',
  INSPIRING = 'inspiring',
  OTHER = 'other',
}

export enum InstagramVideoKind {
  SKIT = 'skit',
  TUTORIAL = 'tutorial',
  DEMO = 'demo',
  TESTIMONIAL = 'testimonial',
  TALKING_HEAD = 'talking-head',
  COMPARISON = 'comparison',
  LIST = 'list',
  OTHER = 'other',
}

export enum InstagramOpeningType {
  SCENE_OR_JOKE = 'cena ou piada',
  AUDIENCE_PROBLEM = 'problema do público',
  QUESTION = 'pergunta',
  NUMBER_OR_RESULT = 'número ou resultado',
  HOW_TO_OR_LIST = 'como fazer ou lista',
  OPINION = 'opinião',
  PRODUCT_ON_SCREEN = 'produto na tela',
  OTHER = 'outro',
}

export enum InstagramProductMoment {
  NONE = 'none',
  ONLY_AT_END = 'only-at-end',
  BEFORE_END = 'before-end',
}

export enum InstagramWhoAppears {
  ONE_PERSON = 'one-person',
  TWO_OR_MORE = 'two-or-more',
  HANDS_ONLY = 'hands-only',
  NOBODY = 'nobody',
  OTHER = 'other',
}

export enum InstagramSpeechOrText {
  SPEECH = 'speech',
  SCREEN_TEXT = 'screen-text',
  SPEECH_AND_TEXT = 'speech-and-text',
  NEITHER = 'neither',
  OTHER = 'other',
}

export enum InstagramEndingType {
  LINK_IN_BIO = 'link-in-bio',
  COMMENT = 'comment',
  FREE_TRIAL = 'free-trial',
  OTHER_ASK = 'other-ask',
  NO_ASK = 'no-ask',
  OTHER = 'other',
}

export type InstagramClaudeReading = {
  openingType: string | null
  opening: string | null
  structure: string | null
  whyItWorked: string | null
  comparedWith: string | null
  tone: InstagramTone | null
  usesHumor: boolean | null
  videoKind: InstagramVideoKind | null
  productMoment: InstagramProductMoment | null
  whoAppears: InstagramWhoAppears | null
  speechOrText: InstagramSpeechOrText | null
  endingType: InstagramEndingType | null
  narrowSubjects: string[] | null
}

export type InstagramLibraryPost = {
  code: string
  link: string
  account: string | null
  accountType: InstagramAccountType | null
  language: InstagramLanguage | null
  publishedAt: string
  publishedAtSource: InstagramPublishedAtSource
  format: InstagramFormat
  readAt: string
  unavailableSince: string | null
  topics: InstagramTopic[]
  facts: InstagramPostFacts
  claudeReading: InstagramClaudeReading
  notMeasured: Record<string, string>
  viewsPerFollower: number | null
  viewsPerFollowerReason: InstagramViewsPerFollowerReason | null
  timesNormal: number | null
  timesNormalReason: InstagramTimesNormalReason | null
  timesNormalMark: InstagramTimesNormalMark | null
  publicPageViews: InstagramMeasuredNumber
  followers: InstagramMeasuredNumber & { source: string }
  videoTabViews: InstagramMeasuredNumber & { handle: string | null }
  readCommentsCount: number | null
}

export type InstagramPostTopic = {
  topic: InstagramTopic
  confirmed: boolean
  reason: string
  origin: InstagramTopicOrigin
  source: string
}

export type InstagramComment = {
  number: number
  text: string
  kind: InstagramCommentKind
  subject: string | null
  toolMentioned: string | null
}

export type InstagramCommentReading = {
  readAt: string
  comments: InstagramComment[] | null
  readCount: number | null
  totalCount: number | null
  notMeasured: Record<string, string>
}

export type InstagramPostDetail = Omit<
  InstagramLibraryPost,
  'topics' | 'facts' | 'readCommentsCount'
> & {
  topics: InstagramPostTopic[]
  facts: InstagramPostFacts & { speech: InstagramSpeechSegment[] | null }
  commentReading: InstagramCommentReading | null
}

export type InstagramLanguageCount = {
  pt: number
  en: number
}

export type InstagramTopicSummary = {
  topic: InstagramTopic
  posts: number
  accounts: number
  byLanguage: InstagramLanguageCount
  checkedByLanguage: InstagramLanguageCount
  discarded: number
  discardedAfterWatching: number
  typicalViews: number | null
  typicalViewsReason: InstagramTypicalViewsReason | null
}

export type InstagramLibrary = {
  collectionId: string
  totalPosts: number
  topicOrder: InstagramTopic[]
  topics: InstagramTopicSummary[]
  posts: InstagramLibraryPost[]
  postsWithoutConfirmedTopic: InstagramUnconfirmedPost[]
}

export type InstagramUnconfirmedPost = InstagramLibraryPost & {
  topicChecks: Pick<InstagramPostTopic, 'topic' | 'reason'>[]
}

export type InstagramCreatorFollowers = {
  value: number
  asPublished: string | null
  readAt: string
  sourceUrl: string | null
  dateOnSource: string | null
  isInstagramOnly: true
  origin: InstagramCreatorFollowersOrigin
}

export type InstagramCreatorFoundThrough = {
  kind: InstagramCreatorFoundThroughKind
  source: string
  url: string | null
  foundAt: string
}

export type InstagramCreatorConnection = {
  kind: InstagramCreatorConnectionKind
  brand: string
  url: string
  readAt: string
}

export type InstagramCreatorVideo = {
  code: string
  timesNormal: number | null
  reason:
    | InstagramCreatorVideoExclusion
    | InstagramTimesNormalMark
    | InstagramTimesNormalReason
    | null
}

export type InstagramCreator = {
  handle: string
  profileUrl: string
  language: InstagramLanguage
  readAt: string
  accountType: InstagramAccountType | null
  area: InstagramCreatorArea | null
  areaDetail: string | null
  audience: string | null
  profileUnavailable: boolean | null
  followers: InstagramCreatorFollowers | null
  foundThrough: InstagramCreatorFoundThrough[]
  connections: InstagramCreatorConnection[] | null
  hasPartnershipNotice: boolean | null
  habitualViews: {
    median: number
    lowest: number
    highest: number
    measuredVideos: number
  } | null
  lastVideo: { publishedAt: string; tabReadAt: string } | null
  citedTools: string[]
  videos: InstagramCreatorVideo[]
  isInLibrary: boolean
  notMeasured: Record<string, string>
}

export type InstagramCreatorLanguageSummary = {
  language: InstagramLanguage
  total: number
  measured: number
  medianViews: number | null
  aboveNormal: number | null
  belowNormal: number | null
  withoutResult: number | null
  withResult: number
  medianTimesNormal: number | null
  connectionsMeasured: number
  withConnection: number | null
}

export type InstagramCreators = {
  collectionId: string
  creators: InstagramCreator[]
  summary: InstagramCreatorLanguageSummary[]
}

export type InstagramExternalFact = {
  id: string
  statement: string
  excerpt: string
  excerptKind: InstagramExternalExcerptKind
  figure: string | null
  sample: string | null
  publishedAt: string | null
  market: InstagramExternalMarket | null
  isSelfDeclared: boolean | null
  questionIds: string[]
  subject: string | null
  subjectMentions: number | null
}

export type InstagramExternalPage = {
  url: string
  readAt: string
  kind: InstagramExternalPageKind
  publisher: string | null
  unavailableReason: string | null
  facts: InstagramExternalFact[]
  notMeasured: Record<string, string>
}

export type InstagramExternalPages = {
  collectionId: string
  pages: InstagramExternalPage[]
}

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

export enum InstagramVisualKind {
  TABLE = 'table',
  BARS = 'bars',
  COMPARISON = 'comparison',
  QUOTES = 'quotes',
  VIDEOS = 'videos',
}

export enum InstagramSheetField {
  SITE = 'site',
  PRICE = 'price',
  FREE_PLAN = 'free-plan',
  DECLARED_USE = 'declared-use',
  CHROME_EXTENSION = 'chrome-extension',
  APP_STORE = 'app-store',
  TRUSTPILOT = 'trustpilot',
  COMMISSION = 'commission',
  CREATOR_PAY = 'creator-pay',
}

export type InstagramRowSource =
  | { post: string }
  | { fact: string }
  | { creator: string }
  | { profile: string }

export type InstagramQuoteSource = Extract<InstagramRowSource, { post: string } | { fact: string }>

type InstagramVisualBase = {
  title: string
  note: string | null
}

export type InstagramTableVisual = InstagramVisualBase & {
  kind: InstagramVisualKind.TABLE
  columns: { label: string; width: number | null }[]
  rows: { id: string; cells: string[]; source: InstagramRowSource | null }[]
}

export type InstagramBarsVisual = InstagramVisualBase & {
  kind: InstagramVisualKind.BARS
  sample: string
  bars: { label: string; value: number; display: string; note: string | null }[]
}

export type InstagramComparisonSide = {
  label: string
  entries: { tag: string | null; title: string; detail: string }[]
}

export type InstagramComparisonVisual = InstagramVisualBase & {
  kind: InstagramVisualKind.COMPARISON
  sides: [InstagramComparisonSide, InstagramComparisonSide]
}

export type InstagramQuote = {
  id: string
  source: InstagramQuoteSource
  text: string | null
  translation: string | null
  context: string
}

export type InstagramQuotesVisual = InstagramVisualBase & {
  kind: InstagramVisualKind.QUOTES
  quotes: InstagramQuote[]
}

export type InstagramVideosVisual = InstagramVisualBase & {
  kind: InstagramVisualKind.VIDEOS
  postCodes: string[]
}

export type InstagramVisual =
  | InstagramTableVisual
  | InstagramBarsVisual
  | InstagramComparisonVisual
  | InstagramQuotesVisual
  | InstagramVideosVisual

export type InstagramAnswerCount = {
  id: string
  value: number
  of: number
  group: string[]
  total: string[]
}

export type InstagramPostSource = {
  code: string
  link: string
  account: string | null
}

export type InstagramFactSource = Omit<
  InstagramExternalFact,
  'questionIds' | 'subject' | 'subjectMentions'
> & {
  publisher: string | null
  url: string
  readAt: string
}

export type InstagramAnswerSources = {
  posts: InstagramPostSource[]
  facts: InstagramFactSource[]
  creators: { handle: string; link: string }[]
  profiles: { handle: string; link: string; followers: number; followersReadAt: string }[]
  comments: { postCode: string; number: number; link: string }[]
}

export type InstagramAnswerPattern = {
  title: string
  detail: string | null
  postCodes: string[]
  countId: string | null
}

export type InstagramAnswer = {
  questionId: string
  updatedAt: string
  state: InstagramAnswerState
  answers: { market: InstagramExternalMarket; text: string }[]
  shortAnswer: string | null
  certainty: { level: InstagramCertaintyLevel; reason: string } | null
  sources: InstagramAnswerSources
  counts: InstagramAnswerCount[]
  patterns: InstagramAnswerPattern[]
  visuals: InstagramVisual[]
  unanswered: { item: string; reason: string; step: 1 | 2 | null }[]
}

export type InstagramAnswers = {
  answers: InstagramAnswer[]
}

export type InstagramSummaryFinding = {
  title: string
  detail: string | null
  posts: InstagramPostSource[]
  counts: InstagramAnswerCount[]
}

export type InstagramSummary = {
  title: string
  paragraph: string
  questionIds: string[]
  findings: InstagramSummaryFinding[]
  updatedAt: string
}

export type InstagramSummaryResponse = {
  summary: InstagramSummary | null
}

export type InstagramSheetPost = {
  code: string
  link: string
  account: string | null
  publishedAt: string
  views: number | null
}

export type InstagramSheetOutsideField = {
  field: InstagramSheetField
  statement: string | null
  figure: string | null
  url: string | null
  readAt: string | null
  reason: string | null
}

export type InstagramBrandSheet = {
  competitor: { id: string; name: string }
  accounts: string[]
  followers: InstagramMeasuredNumber & { source: string | null }
  posts: { own: InstagramSheetPost[]; mentioning: InstagramSheetPost[] }
  opening: { openingType: string | null; count: number; watched: number }
  comments: { read: number; kinds: { kind: InstagramCommentKind; count: number }[] | null }
  outside: InstagramSheetOutsideField[]
}

export type InstagramCharacteristic =
  | 'opening'
  | 'duration'
  | 'who-appears'
  | 'speech-or-text'
  | 'ending'

export type InstagramReadingVerdict = 'more' | 'less' | 'no-clear-difference' | 'few-posts'

export type InstagramDominantBrand = { name: string; count: number; total: number }

export type InstagramOptionComparison = {
  option: string
  videos: string[]
  best: string[]
  common: string[]
  typicalTimesNormal: number | null
  verdict: InstagramReadingVerdict
  dominantBrand: InstagramDominantBrand | null
}

export type InstagramCharacteristicComparison = {
  characteristic: InstagramCharacteristic
  best: string[]
  common: string[]
  options: InstagramOptionComparison[]
}

export type InstagramOpeningExample = {
  code: string
  link: string
  account: string | null
  firstSentence: string
}

export type InstagramOpeningRow = {
  openingType: InstagramOpeningType
  brands: string[]
  creators: string[]
  companies: string[]
  byBrand: { competitorId: string; name: string; count: number }[]
  examples: InstagramOpeningExample[]
}

export type InstagramProductGroup = {
  productMoment: InstagramProductMoment
  videos: string[]
  accounts: number
  typicalTimesNormal: number | null
  comparableVideos: number
  commentsPerThousandViews: number | null
  measuredCommentVideos: number
  toolComments: { count: number; read: number; share: number | null }
}

export type InstagramLanguageRow = {
  kind: 'format' | 'tone' | 'video-kind' | 'who-appears'
  option: string
  count: number
  total: number
  example: { code: string; link: string }
}

export type InstagramLanguageSummary = {
  language: InstagramLanguage.PORTUGUESE | InstagramLanguage.ENGLISH
  readPosts: number
  watchedVideos: number
  brandPosts: number
  rows: InstagramLanguageRow[]
}

export type InstagramSubjectMissing =
  | 'mentions'
  | 'sources'
  | 'offer-too-large'
  | 'offer-not-measured'

export type InstagramSubjectGap = {
  subject: string
  mentions: number
  sources: { kind: 'page' | 'post'; reference: string; mentions: number }[]
  offer: string[]
  handledBy: string[]
  typicalTimesNormal: number | null
  missing: InstagramSubjectMissing[]
}

export type InstagramCrowdedItem = {
  kind: 'subject' | 'opening'
  name: string
  brands: string[]
  videos: string[]
  typicalTimesNormal: number
}

export type InstagramCrowdedCoverage = {
  comparableVideos: number
  withSubject: number
  withOpening: number
  undecided: number
}

export type InstagramComparisons = {
  collectionId: string
  readAt: string | null
  bestAgainstCommon: {
    watchedBrandVideos: number
    comparableBrandVideos: number
    best: string[]
    common: string[]
    characteristics: InstagramCharacteristicComparison[]
  }
  openings: { rows: InstagramOpeningRow[]; unclassifiedVideos: number }
  product: { groups: InstagramProductGroup[]; unclassifiedVideos: number }
  languages: InstagramLanguageSummary[]
  subjects: {
    names: string[]
    libraryPosts: number
    classifiedPosts: number
    gaps: InstagramSubjectGap[]
    closest: InstagramSubjectGap[]
    crowded: InstagramCrowdedItem[]
    crowdedCoverage: InstagramCrowdedCoverage
  }
}
