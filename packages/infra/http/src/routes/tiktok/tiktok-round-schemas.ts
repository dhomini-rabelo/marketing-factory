import { z } from 'zod'
import {
  TiktokBrandStatus,
  TiktokCallToAction,
  TiktokCertainty,
  TiktokChapterId,
  TiktokCustomerPointKind,
  TiktokEvidenceMarket,
  TiktokEvidenceWarning,
  TiktokExpressionAuthor,
  TiktokGapMissing,
  TiktokMarket,
  TiktokMeasureTopic,
  TiktokMediaFormat,
  TiktokOpeningKind,
  TiktokPromiseReach,
  TiktokQueryStatus,
  TIKTOK_QUERY_TOTAL,
  TiktokReachTopic,
  TiktokRoundData,
  TiktokRuleOrigin,
  TiktokRuleSubject,
  TiktokSpeaker,
  TiktokStatementKind,
  TiktokTestOrigin,
  TiktokTone,
  TiktokUsageDimension,
  TiktokVideoGroup,
  TiktokVideoType,
  TiktokYesNo,
} from '@domain/competitor-analysis'
import { urlSchema } from '@infra/http/routes/linkedin/linkedin-schemas'
import { isRealDate } from '@infra/http/routes/seo/seo-schemas'

const MAX_OPENING_LENGTH = 200
const MAX_QUOTE_LENGTH = 200
const MAX_READING_WORDS = 400
const MAX_SUGGESTIONS = 3
const MIN_CONCLUSIONS_WITHOUT_EXPLANATION = 5

const requiredTextSchema = z
  .string()
  .refine((value) => !isBlank(value), { params: { code: 'REQUIRED' } })

const openingSchema = z.string().max(MAX_OPENING_LENGTH)

const quoteTextSchema = z.string().max(MAX_QUOTE_LENGTH)

function isBlank(value: string | null) {
  return !value?.trim()
}

function requireText(context: z.RefinementCtx, field: string, value: string | null) {
  if (isBlank(value)) {
    context.addIssue({ code: 'custom', path: [field], params: { code: 'REQUIRED' } })
  }
}

function countWords(text: string) {
  return text.split(/\s+/).filter(Boolean).length
}

const daySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(isRealDate)

const missingSchema = z.object({ missing: z.string() }).strict()

const valueSchema = z.union([z.string(), missingSchema])

const hypothesisSchema = z
  .object({ kind: z.literal(TiktokStatementKind.HYPOTHESIS), text: z.string() })
  .strict()

function listedSchema<Schema extends z.ZodType>(optionSchema: Schema) {
  return z.union([optionSchema, z.object({ other: z.string() }).strict()])
}

function byMarketSchema<Schema extends z.ZodType>(schema: Schema) {
  return z.object({ [TiktokMarket.BRAZIL]: schema, [TiktokMarket.ABROAD]: schema }).strict()
}

const webEvidenceSchema = z
  .object({
    origin: z.literal('web'),
    kind: z.enum(TiktokStatementKind),
    statement: z.string(),
    translation: z.string().nullable(),
    sourceName: z.string(),
    url: urlSchema,
    publishedAt: z.string().nullable(),
    readAt: daySchema,
    market: z.enum(TiktokEvidenceMarket),
    warnings: z.array(z.enum(TiktokEvidenceWarning)),
  })
  .strict()

const annotationEvidenceSchema = z
  .object({
    origin: z.literal('annotation'),
    kind: z.enum(TiktokStatementKind),
    tool: z.string(),
    queryNumber: z.number(),
    collectedAt: daySchema,
    url: urlSchema.nullable(),
    example: z.boolean(),
  })
  .strict()

const exampleEvidenceSchema = z
  .object({ origin: z.literal('example'), statement: z.string() })
  .strict()

const evidenceSchema = z.discriminatedUnion('origin', [
  webEvidenceSchema,
  annotationEvidenceSchema,
  exampleEvidenceSchema,
])

const webEvidencesSchema = z.array(webEvidenceSchema)

const querySchema = z
  .object({
    number: z.number().int().min(1).max(TIKTOK_QUERY_TOTAL),
    status: z.enum(TiktokQueryStatus),
    reason: z.string().nullable(),
  })
  .strict()
  .superRefine(({ status, reason }, context) => {
    if (status === TiktokQueryStatus.NOT_SEEN) {
      requireText(context, 'reason', reason)
    }
  })

const notCollectedSchema = z.object({ item: z.string(), reason: z.string() }).strict()

const webPageSchema = z
  .object({ url: urlSchema, competitor: z.string().nullable(), opened: z.boolean() })
  .strict()

const webSearchSchema = z
  .object({ text: z.string(), competitor: z.string().nullable() })
  .strict()

const webResearchSchema = z
  .object({
    pages: z.array(webPageSchema),
    searches: z.array(webSearchSchema),
    notSearched: z.array(notCollectedSchema),
  })
  .strict()

const chapterOpeningSchema = z
  .object({
    question: z.string(),
    answers: byMarketSchema(z.string()),
    certainty: z.enum(TiktokCertainty),
    certaintyReason: z.string(),
    unknowns: z.array(z.object({ item: z.string(), searchedIn: z.string() }).strict()),
  })
  .strict()

const chapterShape = { opening: chapterOpeningSchema.nullable() }

const claimSchema = z.object({ text: z.string(), evidences: webEvidencesSchema }).strict()

const chapterIdShape = { chapterId: z.enum(TiktokChapterId) }

const conclusionSchema = z
  .object({
    id: z.string(),
    text: z.string(),
    markets: z.array(z.enum(TiktokMarket)),
    certainty: z.enum(TiktokCertainty),
    evidences: z.array(
      z.discriminatedUnion('origin', [
        webEvidenceSchema.extend(chapterIdShape),
        annotationEvidenceSchema.extend(chapterIdShape),
        exampleEvidenceSchema.extend(chapterIdShape),
      ]),
    ),
  })
  .strict()

const summarySchema = z
  .object({
    ...chapterShape,
    conclusions: z.array(conclusionSchema),
    explanation: z.string().nullable(),
  })
  .strict()
  .superRefine(({ conclusions, explanation }, context) => {
    if (conclusions.length < MIN_CONCLUSIONS_WITHOUT_EXPLANATION) {
      requireText(context, 'explanation', explanation)
    }
  })

const usageEntrySchema = z
  .object({
    dimension: z.enum(TiktokUsageDimension),
    label: z.string(),
    evidences: webEvidencesSchema,
  })
  .strict()

const sizeEstimateSchema = z
  .object({
    scope: z.string(),
    year: z.string(),
    value: z.string(),
    projection: z.string(),
    growth: z.string(),
    evidence: webEvidenceSchema,
  })
  .strict()

const alternativeSchema = z
  .object({
    name: z.string(),
    feature: z.string(),
    plan: z.string(),
    portuguese: z.string(),
    limit: z.string(),
    evidences: webEvidencesSchema,
  })
  .strict()

const ruleSchema = z
  .object({
    subject: z.enum(TiktokRuleSubject),
    point: z.string(),
    origin: z.enum(TiktokRuleOrigin),
    evidence: webEvidenceSchema,
  })
  .strict()

const marketStudySchema = z
  .object({
    ...chapterShape,
    usage: z.array(usageEntrySchema),
    sizes: z.array(sizeEstimateSchema),
    alternatives: z.array(alternativeSchema),
    rules: z.array(ruleSchema),
  })
  .strict()

const customerQuoteSchema = webEvidenceSchema.extend({
  statement: quoteTextSchema,
  translation: quoteTextSchema.nullable(),
  product: z.string(),
})

const customerPointSchema = z
  .object({
    kind: z.enum(TiktokCustomerPointKind),
    market: z.enum(TiktokMarket),
    summary: z.string(),
    brandsSeen: z.number().nullable(),
    quotes: z.array(customerQuoteSchema),
  })
  .strict()

const expressionSchema = z
  .object({
    expression: z.string(),
    market: z.enum(TiktokMarket),
    usedBy: z.enum(TiktokExpressionAuthor),
    reveals: z.string(),
    evidence: webEvidenceSchema,
  })
  .strict()

const customersStudySchema = z
  .object({
    ...chapterShape,
    points: z.array(customerPointSchema),
    vocabulary: z.array(expressionSchema),
    blockers: webEvidencesSchema,
  })
  .strict()

const contentSheetSchema = z
  .object({
    onScreenText: openingSchema,
    about: z.string(),
    theme: hypothesisSchema,
    pain: hypothesisSchema,
    promise: hypothesisSchema,
    mediaFormat: listedSchema(z.enum(TiktokMediaFormat)),
    videoType: listedSchema(z.enum(TiktokVideoType)).nullable(),
    tone: listedSchema(z.enum(TiktokTone)),
    humor: z.enum(TiktokYesNo),
    speaker: listedSchema(z.enum(TiktokSpeaker)),
    productEarly: z.enum(TiktokYesNo),
  })
  .strict()

const callToActionSchema = listedSchema(z.enum(TiktokCallToAction))

const competitorSheetSchema = z
  .object({
    name: z.string(),
    summary: z
      .object({
        promise: requiredTextSchema,
        portuguese: requiredTextSchema,
        price: requiredTextSchema,
      })
      .strict(),
    priceNote: z.string().nullable(),
    certainty: requiredTextSchema,
    unknown: requiredTextSchema,
    promise: webEvidencesSchema,
    audience: webEvidencesSchema,
    portuguese: webEvidencesSchema,
    prices: webEvidencesSchema,
    proofs: webEvidencesSchema,
    praises: webEvidencesSchema,
    complaints: webEvidencesSchema,
    acquisition: webEvidencesSchema,
  })
  .strict()

const brandOnTikTokSchema = z
  .object({
    brand: z.string(),
    status: z.enum(TiktokBrandStatus),
    address: valueSchema,
    whatItDoes: z.string().nullable(),
    numbers: z.string().nullable(),
    declaredBy: z.string().nullable(),
    searchedIn: z.string(),
    evidences: webEvidencesSchema,
  })
  .strict()
  .superRefine(({ numbers, declaredBy }, context) => {
    if (!isBlank(numbers)) {
      requireText(context, 'declaredBy', declaredBy)
    }
  })

const competitorAdSchema = z
  .object({
    id: z.string(),
    advertiser: z.string(),
    opening: openingSchema,
    callToAction: callToActionSchema,
    sheet: contentSheetSchema,
    evidence: evidenceSchema,
  })
  .strict()

const promiseRowSchema = z
  .object({
    promise: z.string(),
    reach: z.enum(TiktokPromiseReach),
    brands: z.array(z.string()),
    evidences: webEvidencesSchema,
  })
  .strict()

const brazilRowSchema = z
  .object({
    name: z.string(),
    site: claimSchema,
    priceInReais: claimSchema,
    transcription: claimSchema,
    support: claimSchema,
    brazilianCustomer: claimSchema,
  })
  .strict()

const criticismSchema = z
  .object({
    criticism: z.string(),
    strength: requiredTextSchema,
    brands: z.array(z.string()),
    evidences: webEvidencesSchema,
  })
  .strict()

const competitorsStudySchema = z
  .object({
    ...chapterShape,
    sheets: z.array(competitorSheetSchema),
    onTikTok: z.array(brandOnTikTokSchema),
    ads: z.array(competitorAdSchema),
    promises: z.array(promiseRowSchema),
    brazil: z.array(brazilRowSchema),
    criticisms: z.array(criticismSchema),
  })
  .strict()

const reachFactSchema = z
  .object({
    topic: z.enum(TiktokReachTopic),
    market: z.enum(TiktokMarket),
    title: z.string(),
    evidence: webEvidenceSchema,
  })
  .strict()

const trendingTopicSchema = z
  .object({
    subject: z.string(),
    market: z.enum(TiktokMarket),
    measured: z.string(),
    evidence: webEvidenceSchema,
  })
  .strict()

const channelCaseSchema = z
  .object({
    company: z.string(),
    measured: z.string(),
    forBusinesses: z.string(),
    toldBy: z.string(),
    evidence: webEvidenceSchema,
  })
  .strict()

const measureSchema = z
  .object({
    topic: z.enum(TiktokMeasureTopic),
    finding: z.string(),
    sample: z.string().nullable(),
    measuredBy: z.string(),
    doesNotProve: z.string(),
    evidence: webEvidenceSchema,
  })
  .strict()

const channelStudySchema = z
  .object({
    ...chapterShape,
    reach: z.array(reachFactSchema),
    trending: z.array(trendingTopicSchema),
    cases: z.array(channelCaseSchema),
    measures: z.array(measureSchema),
  })
  .strict()

const describedVideoSchema = z
  .object({
    id: z.string(),
    account: z.string().nullable(),
    brand: z.string().nullable(),
    market: z.enum(TiktokEvidenceMarket),
    group: z.enum(TiktokVideoGroup),
    opening: openingSchema.nullable(),
    openingKind: z.enum(TiktokOpeningKind).nullable(),
    openingTranslation: z.string().optional(),
    scene: z.string().nullable(),
    format: z.string(),
    whoAppears: z.string().nullable(),
    duration: z.string().nullable(),
    numbers: z.string().nullable(),
    declaredBy: z.string().nullable(),
    paid: z.literal(TiktokYesNo.YES).nullable(),
    banned: z
      .object({ by: z.string(), reason: z.string(), country: z.string() })
      .strict()
      .nullable(),
    evidence: webEvidenceSchema,
  })
  .strict()
  .superRefine(({ numbers, declaredBy }, context) => {
    if (!isBlank(numbers)) {
      requireText(context, 'declaredBy', declaredBy)
    }
  })

const themeSchema = z
  .object({
    term: z.string(),
    popularity: valueSchema,
    lowSupply: z.boolean(),
    contentTheme: z.string().nullable(),
    evidence: evidenceSchema,
  })
  .strict()

const adSchema = z
  .object({
    id: z.string(),
    market: z.enum(TiktokMarket),
    advertiser: z.string(),
    opening: openingSchema,
    callToAction: callToActionSchema,
    likes: valueSchema,
    clickRank: valueSchema,
    sheet: contentSheetSchema,
    evidence: evidenceSchema,
  })
  .strict()

const hashtagSchema = z
  .object({ tag: z.string(), note: z.string(), evidence: evidenceSchema })
  .strict()

const studySchema = z
  .object({
    measured: requiredTextSchema,
    numbers: z.string(),
    sample: requiredTextSchema,
    country: requiredTextSchema,
    period: requiredTextSchema,
    sourceName: requiredTextSchema,
    url: urlSchema,
    sellsRelated: z.string(),
    readAt: daySchema,
    reused: z.boolean(),
    offline: z.boolean(),
  })
  .strict()

const marketReadingSchema = z
  .object({ suggests: z.string(), cannotConclude: z.string() })
  .strict()
  .refine(
    ({ suggests, cannotConclude }) =>
      countWords(`${suggests} ${cannotConclude}`) <= MAX_READING_WORDS,
    { params: { code: 'TOO_LONG', limit: MAX_READING_WORDS, unit: 'words' } },
  )

const contentStudySchema = z
  .object({
    ...chapterShape,
    describedVideos: z.array(describedVideoSchema),
    themes: byMarketSchema(z.union([z.array(themeSchema), missingSchema])),
    ads: z.array(adSchema),
    hashtags: byMarketSchema(z.array(hashtagSchema)),
    studies: z.array(studySchema),
    studyWarnings: z.array(z.string()),
    readings: byMarketSchema(marketReadingSchema),
  })
  .strict()

const creatorVideoSchema = z
  .object({
    id: z.string(),
    opening: openingSchema,
    callToAction: callToActionSchema,
    views: valueSchema,
    sheet: contentSheetSchema,
    evidence: evidenceSchema,
  })
  .strict()

const creatorSchema = z
  .object({
    handle: z.string(),
    market: z.enum(TiktokMarket),
    country: z.string(),
    followers: valueSchema,
    views: valueSchema,
    type: z.string(),
    sponsored: valueSchema,
    reason: z.string(),
    video: creatorVideoSchema,
    evidence: evidenceSchema,
  })
  .strict()

const realCreatorSchema = z
  .object({
    handle: z.string(),
    market: z.enum(TiktokMarket),
    niche: z.string().nullable(),
    size: z.string().nullable(),
    sizeDate: z.string().nullable(),
    brands: z.string().nullable(),
    missing: z.array(z.string()),
    confirmed: z.boolean(),
    evidence: webEvidenceSchema.nullable(),
  })
  .strict()
  .superRefine(({ confirmed, size, sizeDate }, context) => {
    if (confirmed) {
      requireText(context, 'size', size)
      requireText(context, 'sizeDate', sizeDate)
    }
  })

const citedCreatorSchema = z
  .object({
    handle: z.string(),
    market: z.enum(TiktokMarket),
    page: z.string(),
    note: z.string(),
    evidence: evidenceSchema,
  })
  .strict()

const webMentionSchema = z
  .object({
    name: z.string(),
    market: z.enum(TiktokMarket),
    note: z.string(),
    evidence: webEvidenceSchema,
  })
  .strict()

const creatorPaymentSchema = z
  .object({
    payer: z.string(),
    network: z.string(),
    value: z.string(),
    rule: z.string(),
    market: z.enum(TiktokMarket),
    evidence: webEvidenceSchema,
  })
  .strict()

const creatorsStudySchema = z
  .object({
    ...chapterShape,
    fromTool: z.array(creatorSchema),
    real: z.array(realCreatorSchema),
    cited: z.array(citedCreatorSchema),
    webMentions: z.array(webMentionSchema),
    payments: z.array(creatorPaymentSchema),
    searchedWords: z.array(z.string()),
    foundInBrazil: z.number(),
  })
  .strict()

const crossReadingRowSchema = z
  .object({
    id: z.string(),
    pain: z.string(),
    market: z.enum(TiktokMarket),
    customers: claimSchema,
    promisedBy: claimSchema,
    criticized: claimSchema,
    contentTheme: z.string().nullable(),
    suggests: z.string(),
    doesNotProve: z.string(),
  })
  .strict()

const gapSchema = z
  .object({
    id: z.string(),
    crossReadingId: z.string(),
    title: z.string(),
    pain: z.string(),
    missing: z.enum(TiktokGapMissing),
    searchedIn: z.string(),
    wouldConfirm: z.string(),
    whoCanCheck: z.string(),
  })
  .strict()

const suggestionSchema = z
  .object({
    title: z.string(),
    reason: z.string(),
    proof: z.string(),
    conclusionId: z.string(),
    evidence: evidenceSchema,
  })
  .strict()

const testSuggestionSchema = z
  .object({
    title: requiredTextSchema,
    format: requiredTextSchema,
    theme: requiredTextSchema,
    tone: listedSchema(z.enum(TiktokTone)),
    openingExample: requiredTextSchema,
    inspiredByIds: z.array(z.string()).min(1),
    publications: z.number().int().min(1),
    metric: requiredTextSchema,
    unknown: requiredTextSchema,
    from: z.object({ type: z.enum(TiktokTestOrigin), id: z.string() }).strict(),
    accountHistory: z.string().nullable(),
    evidence: evidenceSchema,
  })
  .strict()

const opportunitiesStudySchema = z
  .object({
    ...chapterShape,
    crossReading: z.array(crossReadingRowSchema),
    gaps: z.array(gapSchema),
    formats: z.array(suggestionSchema).max(MAX_SUGGESTIONS),
    creatorsToContact: z.array(suggestionSchema).max(MAX_SUGGESTIONS),
    tests: z.array(testSuggestionSchema).max(MAX_SUGGESTIONS),
  })
  .strict()

export const tiktokRoundBodySchema = z
  .object({
    collectedAt: daySchema,
    queries: z.array(querySchema),
    notCollected: z.array(notCollectedSchema),
    web: webResearchSchema,
    summary: summarySchema,
    market: marketStudySchema,
    customers: customersStudySchema,
    competitors: competitorsStudySchema,
    channel: channelStudySchema,
    content: contentStudySchema,
    creators: creatorsStudySchema,
    opportunities: opportunitiesStudySchema,
  })
  .strict() satisfies z.ZodType<TiktokRoundData>

export const tiktokProjectParamsSchema = z.object({ id: z.string() })

export const tiktokRoundParamsSchema = tiktokProjectParamsSchema.extend({ roundId: z.string() })
