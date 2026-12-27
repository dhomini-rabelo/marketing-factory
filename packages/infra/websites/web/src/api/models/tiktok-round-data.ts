export enum TiktokMarket {
  BRAZIL = 'brazil',
  ABROAD = 'abroad',
}

export enum TiktokEvidenceMarket {
  BRAZIL = 'brazil',
  ABROAD = 'abroad',
  UNSTATED = 'unstated',
}

export enum TiktokStatementKind {
  FACT = 'fact',
  HYPOTHESIS = 'hypothesis',
}

export enum TiktokEvidenceWarning {
  INTERESTED_SOURCE = 'fonte interessada',
  SEEN_ONLY_IN_SEARCH = 'visto só na busca',
  UNCHECKED_QUOTE = 'frase não conferida',
  REUSED = 'reaproveitado',
}

export enum TiktokQueryStatus {
  DONE = 'done',
  NOT_SEEN = 'notSeen',
}

export enum TiktokCertainty {
  HIGH = 'alta',
  MEDIUM = 'média',
  LOW = 'baixa',
}

export enum TiktokCallToAction {
  FREE_TRIAL = 'testar grátis',
  LEARN_MORE = 'saber mais',
  DOWNLOAD = 'baixar',
  SIGN_UP = 'cadastrar',
  FOLLOW = 'seguir para mais',
  COMMENT = 'comentar',
  NONE = 'sem chamada',
  UNKNOWN = 'não dá para saber',
}

export enum TiktokTestOrigin {
  PAIN = 'pain',
  GAP = 'gap',
}

export enum TiktokMediaFormat {
  VIDEO = 'vídeo',
  CAROUSEL = 'carrossel',
  IMAGE = 'imagem',
  UNKNOWN = 'não dá para saber',
}

export enum TiktokVideoType {
  DEMONSTRATION = 'demonstração',
  UGC = 'UGC',
  TALKING_PERSON = 'pessoa falando',
  SKIT = 'encenação',
  TUTORIAL = 'tutorial',
  UNKNOWN = 'não dá para saber',
}

export enum TiktokTone {
  INFORMAL = 'informal',
  NEUTRAL = 'neutro',
  FORMAL = 'formal',
  UNKNOWN = 'não dá para saber',
}

export enum TiktokYesNo {
  YES = 'sim',
  NO = 'não',
  UNKNOWN = 'não dá para saber',
}

export enum TiktokSpeaker {
  CREATOR = 'criador',
  COMPANY_PERSON = 'pessoa da empresa',
  ACTOR = 'ator',
  SCREEN_ONLY = 'só a tela',
  UNKNOWN = 'não dá para saber',
}

export enum TiktokChapterId {
  SUMMARY = 'resumo',
  MARKET = 'mercado',
  CUSTOMERS = 'clientes',
  COMPETITORS = 'concorrentes',
  CHANNEL = 'canal',
  CONTENT = 'conteudo',
  CREATORS = 'criadores',
  OPPORTUNITIES = 'oportunidades',
}

export enum TiktokUsageDimension {
  SITUATION = 'situação',
  SECTOR = 'setor',
  WORK_MODE = 'regime de trabalho',
  EVALUATOR_SIZE = 'porte de quem avalia',
}

export enum TiktokRuleSubject {
  MEETING_RECORDING = 'gravação de reunião',
  CREATOR_ADVERTISING = 'publicidade com criador',
}

export enum TiktokRuleOrigin {
  LAW = 'lei',
  OFFICIAL_GUIDE = 'guia oficial',
  THIRD_PARTY_READING = 'leitura de outra pessoa',
}

export enum TiktokCustomerPointKind {
  DESIRE = 'desejo',
  COMPLAINT = 'queixa',
  SWITCH_REASON = 'motivo de troca',
}

export enum TiktokExpressionAuthor {
  CUSTOMER = 'cliente',
  PRESS_AND_BRANDS = 'imprensa e marcas',
}

export enum TiktokPromiseReach {
  ALL = 'todos',
  SEVERAL = 'vários',
  ONLY_ONE = 'só um',
  NONE = 'nenhum',
}

export enum TiktokReachTopic {
  REACH = 'alcance',
  AGE = 'idade',
  SEARCH = 'busca',
}

export enum TiktokMeasureTopic {
  FREQUENCY = 'frequência',
  DURATION = 'duração',
  TIME_OF_DAY = 'horário',
  FIRST_SECONDS = 'primeiros segundos',
  COMPETITION = 'disputa',
}

export enum TiktokBrandStatus {
  PUBLISHED_CASE = 'caso publicado',
  ONLY_JOB_OPENING = 'só vaga',
  NOT_FOUND = 'não achado',
}

export enum TiktokVideoGroup {
  WORK = 'trabalho',
  AI_TOOLS = 'ferramentas de IA',
  STUDY = 'estudo',
  BANNED = 'vetado',
}

export enum TiktokOpeningKind {
  SPEECH = 'fala',
  ON_SCREEN_TEXT = 'texto na tela',
  CAPTION = 'legenda',
  SCENE_ONLY = 'só a cena',
}

export enum TiktokGapMissing {
  PROMISE = 'promessa',
  CONTENT = 'conteúdo',
}

export enum TiktokPageSource {
  FILE = 'file',
  PASTED_LINKS = 'pasted-links',
}

export enum TiktokAccountConfirmation {
  CONFIRMED = 'confirmed',
  UNCONFIRMED = 'unconfirmed',
  NOT_FOUND = 'not-found',
}

export enum TiktokPostKind {
  VIDEO = 'video',
  PHOTO = 'photo',
}

export enum TiktokBrandMentionAnswer {
  YES = 'yes',
  NO = 'no',
  UNKNOWN = 'unknown',
}

export type TiktokMissing = { missing: string }

export type TiktokValue = string | TiktokMissing

export type TiktokListed<Option> = Option | { other: string }

export type TiktokHypothesis = { kind: TiktokStatementKind.HYPOTHESIS; text: string }

export type TiktokWebEvidence = {
  origin: 'web'
  kind: TiktokStatementKind
  statement: string
  translation: string | null
  sourceName: string
  url: string
  publishedAt: string | null
  readAt: string
  market: TiktokEvidenceMarket
  warnings: TiktokEvidenceWarning[]
}

export type TiktokAnnotationEvidence = {
  origin: 'annotation'
  kind: TiktokStatementKind
  tool: string
  queryNumber: number
  collectedAt: string
  url: string | null
  example: boolean
}

export type TiktokExampleEvidence = { origin: 'example'; statement: string }

export type TiktokEvidence = TiktokWebEvidence | TiktokAnnotationEvidence | TiktokExampleEvidence

export type TiktokQuery = { number: number; status: TiktokQueryStatus; reason: string | null }

export type TiktokNotCollected = { item: string; reason: string }

export type TiktokWebPage = { url: string; competitor: string | null; opened: boolean }

export type TiktokWebSearch = { text: string; competitor: string | null }

export type TiktokWebResearch = {
  pages: TiktokWebPage[]
  searches: TiktokWebSearch[]
  notSearched: TiktokNotCollected[]
}

export type TiktokChapterOpening = {
  question: string
  answers: Record<TiktokMarket, string>
  certainty: TiktokCertainty
  certaintyReason: string
  unknowns: { item: string; searchedIn: string }[]
}

export type TiktokChapter = { opening: TiktokChapterOpening | null }

export type TiktokClaim = { text: string; evidences: TiktokWebEvidence[] }

export type TiktokConclusion = {
  id: string
  text: string
  markets: TiktokMarket[]
  certainty: TiktokCertainty
  evidences: (TiktokEvidence & { chapterId: TiktokChapterId })[]
}

export type TiktokSummary = TiktokChapter & {
  conclusions: TiktokConclusion[]
  explanation: string | null
}

export type TiktokUsageEntry = {
  dimension: TiktokUsageDimension
  label: string
  evidences: TiktokWebEvidence[]
}

export type TiktokSizeEstimate = {
  scope: string
  year: string
  value: string
  projection: string
  growth: string
  evidence: TiktokWebEvidence
}

export type TiktokAlternative = {
  name: string
  feature: string
  plan: string
  portuguese: string
  limit: string
  evidences: TiktokWebEvidence[]
}

export type TiktokRule = {
  subject: TiktokRuleSubject
  point: string
  origin: TiktokRuleOrigin
  evidence: TiktokWebEvidence
}

export type TiktokMarketStudy = TiktokChapter & {
  usage: TiktokUsageEntry[]
  sizes: TiktokSizeEstimate[]
  alternatives: TiktokAlternative[]
  rules: TiktokRule[]
}

export type TiktokCustomerQuote = TiktokWebEvidence & { product: string }

export type TiktokCustomerPoint = {
  kind: TiktokCustomerPointKind
  market: TiktokMarket
  summary: string
  brandsSeen: number | null
  quotes: TiktokCustomerQuote[]
}

export type TiktokExpression = {
  expression: string
  market: TiktokMarket
  usedBy: TiktokExpressionAuthor
  reveals: string
  evidence: TiktokWebEvidence
}

export type TiktokCustomersStudy = TiktokChapter & {
  points: TiktokCustomerPoint[]
  vocabulary: TiktokExpression[]
  blockers: TiktokWebEvidence[]
}

export type TiktokContentSheet = {
  onScreenText: string
  about: string
  theme: TiktokHypothesis
  pain: TiktokHypothesis
  promise: TiktokHypothesis
  mediaFormat: TiktokListed<TiktokMediaFormat>
  videoType: TiktokListed<TiktokVideoType> | null
  tone: TiktokListed<TiktokTone>
  humor: TiktokYesNo
  speaker: TiktokListed<TiktokSpeaker>
  productEarly: TiktokYesNo
}

export type TiktokCompetitorSheet = {
  name: string
  summary: { promise: string; portuguese: string; price: string }
  priceNote: string | null
  certainty: string
  unknown: string
  promise: TiktokWebEvidence[]
  audience: TiktokWebEvidence[]
  portuguese: TiktokWebEvidence[]
  prices: TiktokWebEvidence[]
  proofs: TiktokWebEvidence[]
  praises: TiktokWebEvidence[]
  complaints: TiktokWebEvidence[]
  acquisition: TiktokWebEvidence[]
}

export type TiktokBrandOnTikTok = {
  brand: string
  status: TiktokBrandStatus
  address: TiktokValue
  whatItDoes: string | null
  numbers: string | null
  declaredBy: string | null
  searchedIn: string
  evidences: TiktokWebEvidence[]
}

export type TiktokCompetitorAd = {
  id: string
  advertiser: string
  opening: string
  callToAction: TiktokListed<TiktokCallToAction>
  sheet: TiktokContentSheet
  evidence: TiktokEvidence
}

export type TiktokPromiseRow = {
  promise: string
  reach: TiktokPromiseReach
  brands: string[]
  evidences: TiktokWebEvidence[]
}

export type TiktokBrazilRow = {
  name: string
  site: TiktokClaim
  priceInReais: TiktokClaim
  transcription: TiktokClaim
  support: TiktokClaim
  brazilianCustomer: TiktokClaim
}

export type TiktokCriticism = {
  criticism: string
  strength: string
  brands: string[]
  evidences: TiktokWebEvidence[]
}

export type TiktokCompetitorsStudy = TiktokChapter & {
  sheets: TiktokCompetitorSheet[]
  onTikTok: TiktokBrandOnTikTok[]
  ads: TiktokCompetitorAd[]
  promises: TiktokPromiseRow[]
  brazil: TiktokBrazilRow[]
  criticisms: TiktokCriticism[]
}

export type TiktokReachFact = {
  topic: TiktokReachTopic
  market: TiktokMarket
  title: string
  evidence: TiktokWebEvidence
}

export type TiktokTrendingTopic = {
  subject: string
  market: TiktokMarket
  measured: string
  evidence: TiktokWebEvidence
}

export type TiktokChannelCase = {
  company: string
  measured: string
  forBusinesses: string
  toldBy: string
  evidence: TiktokWebEvidence
}

export type TiktokMeasure = {
  topic: TiktokMeasureTopic
  finding: string
  sample: string | null
  measuredBy: string
  doesNotProve: string
  evidence: TiktokWebEvidence
}

export type TiktokChannelStudy = TiktokChapter & {
  reach: TiktokReachFact[]
  trending: TiktokTrendingTopic[]
  cases: TiktokChannelCase[]
  measures: TiktokMeasure[]
}

export type TiktokDescribedVideo = {
  id: string
  account: string | null
  brand: string | null
  market: TiktokEvidenceMarket
  group: TiktokVideoGroup
  opening: string | null
  openingKind: TiktokOpeningKind | null
  openingTranslation?: string
  scene: string | null
  format: string
  whoAppears: string | null
  duration: string | null
  numbers: string | null
  declaredBy: string | null
  paid: TiktokYesNo.YES | null
  banned: { by: string; reason: string; country: string } | null
  evidence: TiktokWebEvidence
}

export type TiktokTheme = {
  term: string
  popularity: TiktokValue
  lowSupply: boolean | TiktokMissing
  contentTheme: string | null
  evidence: TiktokEvidence
}

export type TiktokAd = {
  id: string
  market: TiktokMarket
  advertiser: string
  opening: string
  callToAction: TiktokListed<TiktokCallToAction>
  likes: TiktokValue
  clickRank: TiktokValue
  sheet: TiktokContentSheet
  evidence: TiktokEvidence
}

export type TiktokHashtag = { tag: string; note: string; evidence: TiktokEvidence }

export type TiktokStudy = {
  measured: string
  numbers: string
  sample: string
  country: string
  period: string
  sourceName: string
  url: string
  sellsRelated: string
  readAt: string
  reused: boolean
  offline: boolean
}

export type TiktokMarketReading = { suggests: string; cannotConclude: string }

export type TiktokContentStudy = TiktokChapter & {
  describedVideos: TiktokDescribedVideo[]
  themes: Record<TiktokMarket, TiktokTheme[] | TiktokMissing>
  ads: TiktokAd[]
  hashtags: Record<TiktokMarket, TiktokHashtag[]>
  studies: TiktokStudy[]
  studyWarnings: string[]
  readings: Record<TiktokMarket, TiktokMarketReading>
}

export type TiktokCreatorVideo = {
  id: string
  opening: string
  callToAction: TiktokListed<TiktokCallToAction>
  views: TiktokValue
  sheet: TiktokContentSheet
  evidence: TiktokEvidence
}

export type TiktokCreator = {
  handle: string
  market: TiktokMarket
  country: string
  followers: TiktokValue
  views: TiktokValue
  type: string
  sponsored: TiktokValue
  reason: string
  video: TiktokCreatorVideo
  evidence: TiktokEvidence
}

export type TiktokRealCreator = {
  handle: string
  market: TiktokMarket
  niche: string | null
  size: string | null
  sizeDate: string | null
  brands: string | null
  missing: string[]
  confirmed: boolean
  evidence: TiktokWebEvidence | null
}

export type TiktokCitedCreator = {
  handle: string
  market: TiktokMarket
  page: string
  note: string
  evidence: TiktokEvidence
}

export type TiktokWebMention = {
  name: string
  market: TiktokMarket
  note: string
  evidence: TiktokWebEvidence
}

export type TiktokCreatorPayment = {
  payer: string
  network: string
  value: string
  rule: string
  market: TiktokMarket
  evidence: TiktokWebEvidence
}

export type TiktokCreatorsStudy = TiktokChapter & {
  fromTool: TiktokCreator[]
  real: TiktokRealCreator[]
  cited: TiktokCitedCreator[]
  webMentions: TiktokWebMention[]
  payments: TiktokCreatorPayment[]
  searchedWords: string[]
  foundInBrazil: number
}

export type TiktokCrossReadingRow = {
  id: string
  pain: string
  market: TiktokMarket
  customers: TiktokClaim
  promisedBy: TiktokClaim
  criticized: TiktokClaim
  contentTheme: string | null
  suggests: string
  doesNotProve: string
}

export type TiktokGap = {
  id: string
  crossReadingId: string
  title: string
  pain: string
  missing: TiktokGapMissing
  searchedIn: string
  wouldConfirm: string
  whoCanCheck: string
}

export type TiktokSuggestion = {
  title: string
  reason: string
  proof: string
  conclusionId: string
  evidence: TiktokEvidence
}

export type TiktokTestSuggestion = {
  title: string
  formatTitle?: string
  format: string
  theme: string
  tone: TiktokListed<TiktokTone>
  openingExample: string
  inspiredByIds: string[]
  publications: number
  metric: string
  unknown: string
  from: { type: TiktokTestOrigin; id: string }
  accountHistory: string | null
  evidence: TiktokEvidence
}

export type TiktokOpportunitiesStudy = TiktokChapter & {
  crossReading: TiktokCrossReadingRow[]
  gaps: TiktokGap[]
  formats: TiktokSuggestion[]
  creatorsToContact: TiktokSuggestion[]
  tests: TiktokTestSuggestion[]
}

export type TiktokSavedPage = {
  item: number
  source: TiktokPageSource
  fileName?: string
  readAt: string
}

export type TiktokProfileOwner = { brand: string } | { creator: true }

export type TiktokProfile = {
  item: number
  owner: TiktokProfileOwner
  account?: string
  confirmation?: TiktokAccountConfirmation
  proofUrl?: string
  searchedIn?: string[]
  followers?: TiktokValue
  videoTotal?: number
}

export type TiktokBrandMention = {
  brand: string
  about: TiktokBrandMentionAnswer
  reason: string
}

export type TiktokPost = {
  videoId: string
  account: string
  kind: TiktokPostKind
  url: string
  seenIn: number[]
  views: TiktokValue
  viewsItem?: number
  caption: TiktokValue
  hashtags: string[]
  pinned: boolean
  theme: TiktokHypothesis | TiktokMissing
  format: TiktokHypothesis | TiktokMissing
  hook: TiktokHypothesis | TiktokMissing
  language: TiktokHypothesis | TiktokMissing
  brandMentions?: TiktokBrandMention[]
}

export type TiktokVideoSearch = {
  item: number
  term: string
  brand: string | null
  videoIds: string[]
}

export type TiktokInsideVideo = {
  item: number
  videoId: string
  country: TiktokValue
  paidLabelSeen: boolean | TiktokMissing
  sheet: TiktokContentSheet
  opening: string
  callToAction: TiktokListed<TiktokCallToAction>
  likes: TiktokValue
  saves: TiktokValue
  comments: TiktokValue
  commentQuestions: string[]
}

export type TiktokPagesStudy = {
  pages: TiktokSavedPage[]
  profiles: TiktokProfile[]
  posts: TiktokPost[]
  searches: TiktokVideoSearch[]
  insideVideos: TiktokInsideVideo[]
}

export type TiktokRoundData = {
  scriptVersion?: 2
  tiktokPages?: TiktokPagesStudy
  collectedAt: string
  queries: TiktokQuery[]
  notCollected: TiktokNotCollected[]
  web: TiktokWebResearch
  summary: TiktokSummary
  market: TiktokMarketStudy
  customers: TiktokCustomersStudy
  competitors: TiktokCompetitorsStudy
  channel: TiktokChannelStudy
  content: TiktokContentStudy
  creators: TiktokCreatorsStudy
  opportunities: TiktokOpportunitiesStudy
}
