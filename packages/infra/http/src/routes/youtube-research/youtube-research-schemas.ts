import { z } from 'zod'
import { youtubeResearchChaptersSchema } from './youtube-research-chapters-schemas'
import { measure, videoType } from './youtube-research-fields'
import { youtubeTopicsSchema } from './youtube-research-topics-schemas'
import { count, day, homeMarket, language, listOf, longText, shortText, webUrl } from '../research/research-fields'

const MAXIMUM_COMPETITORS = 20
const MAXIMUM_COMPETITOR_VIDEOS = 1000

const commercialSignal = z.enum(['none', 'affiliate', 'own_product', 'sponsored'])
const tone = z.enum(['positive', 'negative', 'mixed', 'neutral'])
const creatorType = z.enum([
  'general_tutorials', 'ai_automation', 'software_reviews', 'technology', 'productivity',
  'education', 'niche_professional', 'business_sales', 'project_management', 'other',
])
const statementKind = z.enum(['praise', 'criticism', 'price', 'privacy', 'pain', 'feature_request'])
const commentKind = z.enum(['question', 'usage', 'praise', 'criticism', 'request', 'objection'])
const searchOccupant = z.enum(['creator', 'unclassified', 'official', 'category'])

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
  channelUrl: webUrl.nullable(),
  subscribers: count.nullable(),
  videosListed: count.nullable(),
  videosReported: count.nullable(),
  videosLast30Days: count.nullable(),
  videosLast90Days: count.nullable(),
  videosLast365Days: count.nullable(),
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
  sponsor: shortText.optional(),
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
  evidenceUrl: webUrl.nullable(),
  commercialNotes: longText.nullable(),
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

export const youtubeResearchParamsSchema = z.object({ id: z.string() })

export const youtubeResearchBodySchema = z.strictObject({
  collectedAt: day,
  homeMarket,
  sample: z.strictObject({
    searches: count,
    suggestionQueries: count,
    videosRead: count,
    videosOnTopic: count,
    videosWithTranscript: count,
    officialVideos: count,
    commentsAnalyzed: count,
    commentedVideos: count,
  }),
  competitors: listOf(competitor, MAXIMUM_COMPETITORS).min(1),
  videos: listOf(thirdPartyVideo),
  creators: listOf(creator),
  videoTypes: listOf(videoTypeStats),
  searches: listOf(search),
  suggestions: listOf(z.strictObject({ term: shortText, language, items: listOf(longText) })),
  statements: listOf(statement),
  comments: listOf(comment),
  chapters: youtubeResearchChaptersSchema,
  topics: youtubeTopicsSchema.optional(),
})
