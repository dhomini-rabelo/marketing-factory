import { z } from 'zod'

const MAXIMUM_COMPETITORS = 20
const MAXIMUM_COMPETITOR_VIDEOS = 1000
const MAXIMUM_ITEMS = 2000

const shortText = z.string().min(1).max(300)
const longText = z.string().min(1).max(5000)
const segmentText = z.string().max(5000).refine((text) => text.trim() !== '')
const webUrl = z.url({ protocol: /^https?$/ })
const day = z.iso.date()
const count = z.int().min(0)
const measure = z.number().min(0)

function listOf<Item extends z.ZodType>(item: Item, maximum = MAXIMUM_ITEMS) {
  return z.array(item).max(maximum)
}

const language = z.enum(['pt', 'en', 'other'])
const videoType = z.enum([
  'tutorial', 'review', 'comparison', 'list', 'demo', 'news', 'institutional', 'use_case', 'other',
])
const commercialSignal = z.enum(['none', 'affiliate', 'own_product', 'sponsored'])
const tone = z.enum(['positive', 'negative', 'mixed', 'neutral'])
const creatorType = z.enum([
  'general_tutorials', 'ai_automation', 'software_reviews', 'technology', 'productivity',
  'education', 'niche_professional', 'business_sales', 'project_management', 'other',
])
const statementKind = z.enum(['praise', 'criticism', 'price', 'privacy', 'pain', 'feature_request'])
const commentKind = z.enum(['question', 'usage', 'praise', 'criticism', 'request', 'objection'])
const searchOccupant = z.enum(['creator', 'unclassified', 'official', 'category'])

const textSegments = listOf(z.strictObject({ text: segmentText, url: webUrl.nullable() }))
const researchNote = z.strictObject({ title: shortText.nullable(), body: textSegments })
const researchNotes = listOf(researchNote)

const officialVideo = z.strictObject({
  id: longText,
  title: shortText,
  views: count,
  durationSeconds: measure.nullable(),
  publishedAt: day.nullable(),
  timesChannelMedian: measure.nullable(),
  isOutlier: z.boolean(),
  likesPerThousandViews: measure.nullable(),
})

const competitor = z.strictObject({
  name: shortText,
  channelUrl: webUrl,
  subscribers: count.nullable(),
  videosListed: count,
  videosReported: count.nullable(),
  videosLast30Days: count,
  videosLast90Days: count,
  videosLast365Days: count,
  medianViews: measure.nullable(),
  maxViews: count.nullable(),
  medianDurationSeconds: measure.nullable(),
  mentions: z.strictObject({
    videos: count,
    portuguese: count,
    positive: count,
    negative: count,
    mixed: count,
    neutral: count,
    withCriticism: count,
  }),
  notes: researchNotes,
  videos: listOf(officialVideo, MAXIMUM_COMPETITOR_VIDEOS),
})

const thirdPartyVideo = z.strictObject({
  id: longText,
  title: shortText,
  channelId: longText,
  channelName: shortText,
  views: count,
  publishedAt: day.nullable(),
  language,
  type: videoType,
  mainBrand: longText.nullable(),
  commercialSignal,
  commercialExcerpt: longText.nullable(),
  timesChannelMedian: measure.nullable(),
  basis: z.enum(['transcript', 'metadata']),
  summary: longText.nullable(),
  brands: listOf(z.strictObject({ name: shortText, tone, verdict: longText.nullable() })),
})

const creator = z.strictObject({
  channelId: longText,
  name: shortText,
  url: webUrl,
  language,
  country: longText.nullable(),
  subscribers: count.nullable(),
  typicalViews: measure.nullable(),
  videosOnTopic: count,
  viewsOnTopic: count,
  lastVideoAt: day.nullable(),
  type: creatorType.nullable(),
  niche: longText.nullable(),
  fit: z.literal([0, 1, 2, 3]).nullable(),
  reason: longText.nullable(),
  evidenceUrl: webUrl.nullable(),
  commercialNotes: longText.nullable(),
})

const outreach = z.strictObject({
  order: count,
  stage: z.enum(['brazil', 'english']),
  channelId: longText,
  proofVideoId: longText,
  proofLabel: shortText,
  reason: textSegments.nullable(),
  caution: textSegments,
})

const videoTypeStats = z.strictObject({
  type: videoType,
  language: z.enum(['pt', 'en']),
  videos: count,
  medianViews: measure,
  recentVideos: count,
  recentMedianViews: measure.nullable(),
  recentTimesChannelMedian: measure.nullable(),
  recentTimesSample: count,
})

const search = z.strictObject({
  term: shortText,
  language,
  filter: longText.nullable(),
  results: listOf(
    z.strictObject({
      position: count,
      videoId: longText,
      title: shortText,
      channelName: shortText,
      views: count.nullable(),
      occupant: searchOccupant,
      officialBrand: longText.nullable(),
    }),
  ),
})

const statement = z.strictObject({
  videoId: longText,
  brand: longText.nullable(),
  kind: statementKind,
  topic: shortText,
  language,
  text: longText,
  quote: longText.nullable(),
})

const comment = z.strictObject({
  videoId: longText,
  videoTitle: shortText,
  brand: longText.nullable(),
  kind: commentKind,
  topic: shortText,
  language,
  summary: longText,
  quote: longText.refine((quote) => !quote.includes('@')).nullable(),
  likes: count.nullable(),
})

const gap = z.strictObject({
  order: count,
  title: shortText,
  audience: longText,
  searchTerm: longText.nullable(),
  isBet: z.boolean(),
  evidence: textSegments,
})

export const youtubeResearchParamsSchema = z.object({ id: z.string() })

export const youtubeResearchBodySchema = z.strictObject({
  collectedAt: day,
  sample: z.strictObject({
    searches: count,
    suggestionQueries: count,
    videosRead: count,
    videosOnTopic: count,
    videosWithTranscript: count,
    officialVideos: count,
    commentsAnalyzed: count,
    commentedVideos: count,
    creatorsEvaluated: count,
  }),
  lead: researchNotes,
  conclusions: researchNotes,
  recommendation: researchNote,
  notes: z.strictObject({
    officialChannels: researchNotes,
    outliers: researchNotes,
    everyday: researchNotes,
    creators: researchNotes,
    sponsorship: researchNotes,
    outreach: researchNotes,
    videoTypes: researchNotes,
    smallChannels: researchNotes,
    themes: researchNotes,
    suggestions: researchNotes,
    searches: researchNotes,
    mentions: researchNotes,
    allBrands: researchNotes,
    questions: researchNotes,
    plan: researchNotes,
    production: researchNotes,
    creatorSteps: researchNotes,
    limits: researchNotes,
    method: researchNotes,
  }),
  competitors: listOf(competitor, MAXIMUM_COMPETITORS).min(1),
  videos: listOf(thirdPartyVideo),
  creators: listOf(creator),
  outreach: listOf(outreach),
  videoTypes: listOf(videoTypeStats),
  searches: listOf(search),
  suggestions: listOf(z.strictObject({ term: shortText, language, items: listOf(longText) })),
  statements: listOf(statement),
  comments: listOf(comment),
  gaps: listOf(gap),
})
