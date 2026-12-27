import { z } from 'zod'
import {
  TiktokAccountConfirmation,
  TiktokBrandMentionAnswer,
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
  TiktokPageSource,
  TiktokPostKind,
  TiktokPromiseReach,
  TiktokQueryStatus,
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
  readTiktokVideoNumber,
} from '@domain/competitor-analysis'
import { isRealDate } from '@infra/http/routes/seo/seo-schemas'

const MAX_OPENING_LENGTH = 200
const MAX_QUOTE_LENGTH = 200
const MAX_READING_WORDS = 400
const MAX_SUGGESTIONS = 3
const MAX_CONCLUSIONS = 7
const MAX_GAPS = 5
const MIN_CONCLUSIONS_WITHOUT_EXPLANATION = 5
const MAX_URL_LENGTH = 500
const MAX_CAPTION_LENGTH = 200
const MAX_COMMENT_QUESTION_LENGTH = 200
const MAX_COMMENT_QUESTIONS = 5
const MAX_INSIDE_VIDEOS = 12
const FIRST_PAGE_ITEM = 1
const LAST_PAGE_ITEM = 44
const FIRST_SEARCH_ITEM = 7
const LAST_SEARCH_ITEM = 24
const FIRST_INSIDE_VIDEO_ITEM = 25
const LAST_INSIDE_VIDEO_ITEM = 36
const DIGITS_ONLY = /^\d+$/

export const MISSING_SHAPE = '{ missing }'

export const OWNER_SHAPE = '{ "brand": "brand name" } or { "creator": true }'

const requiredTextSchema = z
  .string()
  .refine((value) => !isBlank(value), { params: { code: 'REQUIRED' } })

const openingSchema = z.string().max(MAX_OPENING_LENGTH)

const quoteTextSchema = z.string().max(MAX_QUOTE_LENGTH)

function isBlank(value: string | null) {
  return !value?.trim()
}

function addRequiredIssue(context: z.RefinementCtx, field: string) {
  context.addIssue({ code: 'custom', path: [field], params: { code: 'REQUIRED' } })
}

function addLeftOutIssue(context: z.RefinementCtx, field: string) {
  context.addIssue({
    code: 'custom',
    path: [field],
    params: { code: 'INVALID_FORMAT', problem: 'must be left out in this item' },
  })
}

function requireText(context: z.RefinementCtx, field: string, value: string | null) {
  if (isBlank(value)) {
    addRequiredIssue(context, field)
  }
}

function countWords(text: string) {
  return text.split(/\s+/).filter(Boolean).length
}

const daySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(isRealDate)

const missingSchema = z.object({ missing: requiredTextSchema }).strict()

function orMissingSchema<Schema extends z.ZodType>(schema: Schema) {
  return z.union([schema, missingSchema], { error: MISSING_SHAPE })
}

const valueSchema = orMissingSchema(requiredTextSchema)

const urlSchema = z.url({ protocol: /^https?$/ }).max(MAX_URL_LENGTH)

const countSchema = z.number().int().min(0)

const hypothesisSchema = z
  .object({ kind: z.literal(TiktokStatementKind.HYPOTHESIS), text: requiredTextSchema })
  .strict()

function listedSchema<Schema extends z.ZodType>(optionSchema: Schema) {
  return z.union([optionSchema, z.object({ other: requiredTextSchema }).strict()])
}

function byMarketSchema<Schema extends z.ZodType>(schema: Schema) {
  return z.object({ [TiktokMarket.BRAZIL]: schema, [TiktokMarket.ABROAD]: schema }).strict()
}

const webEvidenceSchema = z
  .object({
    origin: z.literal('web'),
    kind: z.enum(TiktokStatementKind),
    statement: requiredTextSchema,
    translation: z.string().nullable(),
    sourceName: requiredTextSchema,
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
    tool: requiredTextSchema,
    queryNumber: z.number().int().min(1),
    collectedAt: daySchema,
    url: urlSchema.nullable(),
    example: z.boolean(),
  })
  .strict()

const exampleEvidenceSchema = z
  .object({ origin: z.literal('example'), statement: requiredTextSchema })
  .strict()

const evidenceSchema = z.discriminatedUnion('origin', [
  webEvidenceSchema,
  annotationEvidenceSchema,
  exampleEvidenceSchema,
])

const webEvidencesSchema = z.array(webEvidenceSchema)

const querySchema = z
  .object({
    number: z.number().int().min(1),
    status: z.enum(TiktokQueryStatus),
    reason: z.string().nullable(),
  })
  .strict()
  .superRefine(({ status, reason }, context) => {
    if (status === TiktokQueryStatus.NOT_SEEN) {
      requireText(context, 'reason', reason)
    }
  })

const notCollectedSchema = z.object({ item: requiredTextSchema, reason: requiredTextSchema }).strict()

const webPageSchema = z
  .object({ url: urlSchema, competitor: z.string().nullable(), opened: z.boolean() })
  .strict()

const webSearchSchema = z
  .object({ text: requiredTextSchema, competitor: z.string().nullable() })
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
    question: requiredTextSchema,
    answers: byMarketSchema(requiredTextSchema),
    certainty: z.enum(TiktokCertainty),
    certaintyReason: requiredTextSchema,
    unknowns: z.array(z.object({ item: requiredTextSchema, searchedIn: requiredTextSchema }).strict()),
  })
  .strict()

const chapterShape = { opening: chapterOpeningSchema.nullable() }

const claimSchema = z.object({ text: requiredTextSchema, evidences: webEvidencesSchema }).strict()

const chapterIdShape = { chapterId: z.enum(TiktokChapterId) }

const conclusionSchema = z
  .object({
    id: requiredTextSchema,
    text: requiredTextSchema,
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
    conclusions: z.array(conclusionSchema).max(MAX_CONCLUSIONS),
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
    label: requiredTextSchema,
    evidences: webEvidencesSchema,
  })
  .strict()

const sizeEstimateSchema = z
  .object({
    scope: requiredTextSchema,
    year: requiredTextSchema,
    value: requiredTextSchema,
    projection: requiredTextSchema,
    growth: requiredTextSchema,
    evidence: webEvidenceSchema,
  })
  .strict()

const alternativeSchema = z
  .object({
    name: requiredTextSchema,
    feature: requiredTextSchema,
    plan: requiredTextSchema,
    portuguese: requiredTextSchema,
    limit: requiredTextSchema,
    evidences: webEvidencesSchema,
  })
  .strict()

const ruleSchema = z
  .object({
    subject: z.enum(TiktokRuleSubject),
    point: requiredTextSchema,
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
  statement: requiredTextSchema.max(MAX_QUOTE_LENGTH),
  translation: quoteTextSchema.nullable(),
  product: requiredTextSchema,
})

const customerPointSchema = z
  .object({
    kind: z.enum(TiktokCustomerPointKind),
    market: z.enum(TiktokMarket),
    summary: requiredTextSchema,
    brandsSeen: countSchema.nullable(),
    quotes: z.array(customerQuoteSchema),
  })
  .strict()

const expressionSchema = z
  .object({
    expression: requiredTextSchema,
    market: z.enum(TiktokMarket),
    usedBy: z.enum(TiktokExpressionAuthor),
    reveals: requiredTextSchema,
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
    about: requiredTextSchema,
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
    name: requiredTextSchema,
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
    brand: requiredTextSchema,
    status: z.enum(TiktokBrandStatus),
    address: valueSchema,
    whatItDoes: z.string().nullable(),
    numbers: z.string().nullable(),
    declaredBy: z.string().nullable(),
    searchedIn: requiredTextSchema,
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
    id: requiredTextSchema,
    advertiser: requiredTextSchema,
    opening: openingSchema,
    callToAction: callToActionSchema,
    sheet: contentSheetSchema,
    evidence: evidenceSchema,
  })
  .strict()

const promiseRowSchema = z
  .object({
    promise: requiredTextSchema,
    reach: z.enum(TiktokPromiseReach),
    brands: z.array(requiredTextSchema),
    evidences: webEvidencesSchema,
  })
  .strict()

const brazilRowSchema = z
  .object({
    name: requiredTextSchema,
    site: claimSchema,
    priceInReais: claimSchema,
    transcription: claimSchema,
    support: claimSchema,
    brazilianCustomer: claimSchema,
  })
  .strict()

const criticismSchema = z
  .object({
    criticism: requiredTextSchema,
    strength: requiredTextSchema,
    brands: z.array(requiredTextSchema),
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
    title: requiredTextSchema,
    evidence: webEvidenceSchema,
  })
  .strict()

const trendingTopicSchema = z
  .object({
    subject: requiredTextSchema,
    market: z.enum(TiktokMarket),
    measured: requiredTextSchema,
    evidence: webEvidenceSchema,
  })
  .strict()

const channelCaseSchema = z
  .object({
    company: requiredTextSchema,
    measured: requiredTextSchema,
    forBusinesses: requiredTextSchema,
    toldBy: requiredTextSchema,
    evidence: webEvidenceSchema,
  })
  .strict()

const measureSchema = z
  .object({
    topic: z.enum(TiktokMeasureTopic),
    finding: requiredTextSchema,
    sample: z.string().nullable(),
    measuredBy: requiredTextSchema,
    doesNotProve: requiredTextSchema,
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
    id: requiredTextSchema,
    account: z.string().nullable(),
    brand: z.string().nullable(),
    market: z.enum(TiktokEvidenceMarket),
    group: z.enum(TiktokVideoGroup),
    opening: openingSchema.nullable(),
    openingKind: z.enum(TiktokOpeningKind).nullable(),
    openingTranslation: openingSchema.optional(),
    scene: z.string().nullable(),
    format: requiredTextSchema,
    whoAppears: z.string().nullable(),
    duration: z.string().nullable(),
    numbers: z.string().nullable(),
    declaredBy: z.string().nullable(),
    paid: z.literal(TiktokYesNo.YES).nullable(),
    banned: z
      .object({ by: requiredTextSchema, reason: requiredTextSchema, country: requiredTextSchema })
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
    term: requiredTextSchema,
    popularity: valueSchema,
    lowSupply: orMissingSchema(z.boolean()),
    contentTheme: z.string().nullable(),
    evidence: evidenceSchema,
  })
  .strict()

const adSchema = z
  .object({
    id: requiredTextSchema,
    market: z.enum(TiktokMarket),
    advertiser: requiredTextSchema,
    opening: openingSchema,
    callToAction: callToActionSchema,
    likes: valueSchema,
    clickRank: valueSchema,
    sheet: contentSheetSchema,
    evidence: evidenceSchema,
  })
  .strict()

const hashtagSchema = z
  .object({ tag: requiredTextSchema, note: requiredTextSchema, evidence: evidenceSchema })
  .strict()

const studySchema = z
  .object({
    measured: requiredTextSchema,
    numbers: requiredTextSchema,
    sample: requiredTextSchema,
    country: requiredTextSchema,
    period: requiredTextSchema,
    sourceName: requiredTextSchema,
    url: urlSchema,
    sellsRelated: requiredTextSchema,
    readAt: daySchema,
    reused: z.boolean(),
    offline: z.boolean(),
  })
  .strict()

const marketReadingSchema = z
  .object({ suggests: requiredTextSchema, cannotConclude: requiredTextSchema })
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
    themes: byMarketSchema(orMissingSchema(z.array(themeSchema))),
    ads: z.array(adSchema),
    hashtags: byMarketSchema(z.array(hashtagSchema)),
    studies: z.array(studySchema),
    studyWarnings: z.array(requiredTextSchema),
    readings: byMarketSchema(marketReadingSchema),
  })
  .strict()

const creatorVideoSchema = z
  .object({
    id: requiredTextSchema,
    opening: openingSchema,
    callToAction: callToActionSchema,
    views: valueSchema,
    sheet: contentSheetSchema,
    evidence: evidenceSchema,
  })
  .strict()

const creatorSchema = z
  .object({
    handle: requiredTextSchema,
    market: z.enum(TiktokMarket),
    country: requiredTextSchema,
    followers: valueSchema,
    views: valueSchema,
    type: requiredTextSchema,
    sponsored: valueSchema,
    reason: requiredTextSchema,
    video: creatorVideoSchema,
    evidence: evidenceSchema,
  })
  .strict()

const realCreatorSchema = z
  .object({
    handle: requiredTextSchema,
    market: z.enum(TiktokMarket),
    niche: z.string().nullable(),
    size: z.string().nullable(),
    sizeDate: z.string().nullable(),
    brands: z.string().nullable(),
    missing: z.array(requiredTextSchema),
    confirmed: z.boolean(),
    evidence: webEvidenceSchema.nullable(),
  })
  .strict()
  .superRefine(({ confirmed, size, sizeDate, evidence }, context) => {
    if (!confirmed) {
      return
    }

    requireText(context, 'size', size)
    requireText(context, 'sizeDate', sizeDate)

    if (!evidence) {
      addRequiredIssue(context, 'evidence')
    }
  })

const citedCreatorSchema = z
  .object({
    handle: requiredTextSchema,
    market: z.enum(TiktokMarket),
    page: requiredTextSchema,
    note: requiredTextSchema,
    evidence: evidenceSchema,
  })
  .strict()

const webMentionSchema = z
  .object({
    name: requiredTextSchema,
    market: z.enum(TiktokMarket),
    note: requiredTextSchema,
    evidence: webEvidenceSchema,
  })
  .strict()

const creatorPaymentSchema = z
  .object({
    payer: requiredTextSchema,
    network: requiredTextSchema,
    value: requiredTextSchema,
    rule: requiredTextSchema,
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
    searchedWords: z.array(requiredTextSchema),
    foundInBrazil: countSchema,
  })
  .strict()

const crossReadingRowSchema = z
  .object({
    id: requiredTextSchema,
    pain: requiredTextSchema,
    market: z.enum(TiktokMarket),
    customers: claimSchema,
    promisedBy: claimSchema,
    criticized: claimSchema,
    contentTheme: z.string().nullable(),
    suggests: requiredTextSchema,
    doesNotProve: requiredTextSchema,
  })
  .strict()

const gapSchema = z
  .object({
    id: requiredTextSchema,
    crossReadingId: requiredTextSchema,
    title: requiredTextSchema,
    pain: requiredTextSchema,
    missing: z.enum(TiktokGapMissing),
    searchedIn: requiredTextSchema,
    wouldConfirm: requiredTextSchema,
    whoCanCheck: requiredTextSchema,
  })
  .strict()

const suggestionSchema = z
  .object({
    title: requiredTextSchema,
    reason: requiredTextSchema,
    proof: requiredTextSchema,
    conclusionId: requiredTextSchema,
    evidence: evidenceSchema,
  })
  .strict()

const testSuggestionSchema = z
  .object({
    title: requiredTextSchema,
    formatTitle: requiredTextSchema,
    format: requiredTextSchema,
    theme: requiredTextSchema,
    tone: listedSchema(z.enum(TiktokTone)),
    openingExample: requiredTextSchema,
    inspiredByIds: z.array(requiredTextSchema).min(1),
    publications: z.number().int().min(1),
    metric: requiredTextSchema,
    unknown: requiredTextSchema,
    from: z.object({ type: z.enum(TiktokTestOrigin), id: requiredTextSchema }).strict(),
    accountHistory: z.string().nullable(),
    evidence: evidenceSchema,
  })
  .strict()

const opportunitiesStudySchema = z
  .object({
    ...chapterShape,
    crossReading: z.array(crossReadingRowSchema),
    gaps: z.array(gapSchema).max(MAX_GAPS),
    formats: z.array(suggestionSchema).max(MAX_SUGGESTIONS),
    creatorsToContact: z.array(suggestionSchema).max(MAX_SUGGESTIONS),
    tests: z.array(testSuggestionSchema).max(MAX_SUGGESTIONS),
  })
  .strict()

const pageItemSchema = z.number().int().min(FIRST_PAGE_ITEM).max(LAST_PAGE_ITEM)

const accountSchema = requiredTextSchema.refine((value) => !value.includes('@'), {
  params: { code: 'INVALID_FORMAT', problem: 'must be the account without @, such as tldv.io' },
})

const videoIdSchema = z.string().refine((value) => DIGITS_ONLY.test(value), {
  params: { code: 'INVALID_FORMAT', problem: 'must be the video number as text, only digits' },
})

const videoUrlSchema = urlSchema.refine((url) => readTiktokVideoNumber(url) !== null, {
  params: {
    code: 'INVALID_FORMAT',
    problem:
      'must be the full link of the video, such as https://www.tiktok.com/@account/video/7720299344687205655, open the short link and copy the address',
  },
})

const savedPageSchema = z
  .object({
    item: pageItemSchema,
    source: z.enum(TiktokPageSource),
    fileName: requiredTextSchema.optional(),
    readAt: z.iso.datetime({ offset: true }),
  })
  .strict()
  .superRefine(({ source, fileName }, context) => {
    const isFile = source === TiktokPageSource.FILE

    if (isFile && fileName === undefined) {
      addRequiredIssue(context, 'fileName')
    }

    if (!isFile && fileName !== undefined) {
      addLeftOutIssue(context, 'fileName')
    }
  })

const profileOwnerSchema = z.union(
  [
    z.object({ brand: requiredTextSchema }).strict(),
    z.object({ creator: z.literal(true) }).strict(),
  ],
  { error: OWNER_SHAPE },
)

const profileSchema = z
  .object({
    item: pageItemSchema,
    owner: profileOwnerSchema,
    account: accountSchema.optional(),
    confirmation: z.enum(TiktokAccountConfirmation).optional(),
    proofUrl: urlSchema.optional(),
    searchedIn: z.array(requiredTextSchema).optional(),
    followers: valueSchema.optional(),
    videoTotal: countSchema.optional(),
  })
  .strict()
  .superRefine(({ owner, account, confirmation, proofUrl, searchedIn, followers }, context) => {
    const isBrand = 'brand' in owner
    const isConfirmed = confirmation === TiktokAccountConfirmation.CONFIRMED
    const isNotFound = confirmation === TiktokAccountConfirmation.NOT_FOUND

    if (isBrand && confirmation === undefined) {
      addRequiredIssue(context, 'confirmation')
    }

    if (!isBrand && confirmation !== undefined) {
      addLeftOutIssue(context, 'confirmation')
    }

    if (isConfirmed && proofUrl === undefined) {
      addRequiredIssue(context, 'proofUrl')
    }

    if (!isConfirmed && proofUrl !== undefined) {
      addLeftOutIssue(context, 'proofUrl')
    }

    if (isNotFound && !searchedIn?.length) {
      addRequiredIssue(context, 'searchedIn')
    }

    if (!isNotFound && searchedIn !== undefined) {
      addLeftOutIssue(context, 'searchedIn')
    }

    if (!isNotFound && account === undefined) {
      addRequiredIssue(context, 'account')
    }

    if (account !== undefined && followers === undefined) {
      addRequiredIssue(context, 'followers')
    }
  })

const brandMentionSchema = z
  .object({
    brand: requiredTextSchema,
    about: z.enum(TiktokBrandMentionAnswer),
    reason: requiredTextSchema,
  })
  .strict()

const postSchema = z
  .object({
    videoId: videoIdSchema,
    account: accountSchema,
    kind: z.enum(TiktokPostKind),
    url: videoUrlSchema,
    seenIn: z.array(pageItemSchema).min(1),
    views: valueSchema,
    viewsItem: pageItemSchema.optional(),
    caption: orMissingSchema(requiredTextSchema.max(MAX_CAPTION_LENGTH)),
    hashtags: z.array(requiredTextSchema),
    pinned: z.boolean(),
    theme: orMissingSchema(hypothesisSchema),
    format: orMissingSchema(hypothesisSchema),
    hook: orMissingSchema(hypothesisSchema),
    language: orMissingSchema(hypothesisSchema),
    brandMentions: z.array(brandMentionSchema).optional(),
  })
  .strict()
  .superRefine(({ views, viewsItem, seenIn }, context) => {
    if (typeof views === 'string' && viewsItem === undefined) {
      addRequiredIssue(context, 'viewsItem')
    }

    if (viewsItem !== undefined && !seenIn.includes(viewsItem)) {
      context.addIssue({
        code: 'custom',
        path: ['viewsItem'],
        params: {
          code: 'INVALID_FORMAT',
          problem: 'must be one of the items in seenIn, the page where the views were read',
        },
      })
    }
  })

const videoSearchSchema = z
  .object({
    item: z.number().int().min(FIRST_SEARCH_ITEM).max(LAST_SEARCH_ITEM),
    term: requiredTextSchema,
    brand: requiredTextSchema.nullable(),
    videoIds: z.array(videoIdSchema),
  })
  .strict()

const insideVideoSchema = z
  .object({
    item: z.number().int().min(FIRST_INSIDE_VIDEO_ITEM).max(LAST_INSIDE_VIDEO_ITEM),
    videoId: videoIdSchema,
    country: valueSchema,
    paidLabelSeen: orMissingSchema(z.boolean()),
    sheet: contentSheetSchema,
    opening: openingSchema,
    callToAction: callToActionSchema,
    likes: valueSchema,
    saves: valueSchema,
    comments: valueSchema,
    commentQuestions: z
      .array(requiredTextSchema.max(MAX_COMMENT_QUESTION_LENGTH))
      .max(MAX_COMMENT_QUESTIONS),
  })
  .strict()

const tiktokPagesSchema = z
  .object({
    pages: z.array(savedPageSchema),
    profiles: z.array(profileSchema),
    posts: z.array(postSchema),
    searches: z.array(videoSearchSchema),
    insideVideos: z.array(insideVideoSchema).max(MAX_INSIDE_VIDEOS),
  })
  .strict()

export const tiktokRoundBodySchema = z
  .object({
    scriptVersion: z.literal(2).optional(),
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
    tiktokPages: tiktokPagesSchema.optional(),
  })
  .strict() satisfies z.ZodType<TiktokRoundData>

export const tiktokProjectParamsSchema = z.object({ id: z.string() })

export const tiktokRoundParamsSchema = tiktokProjectParamsSchema.extend({ roundId: z.string() })
