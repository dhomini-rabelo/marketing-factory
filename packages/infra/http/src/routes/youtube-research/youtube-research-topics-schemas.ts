import { z } from 'zod'
import { certainty, identifiedListOf } from '../research/research-evidence-schemas'
import { count, day, language, listOf, longText, shortText } from '../research/research-fields'
import { measure, videoType } from './youtube-research-fields'

const MAXIMUM_TOPICS = 60
const MAXIMUM_SECONDARY_TOPICS = 2
const MAXIMUM_READING_VIDEOS = 10
const STATS_LANGUAGES = ['pt', 'en'] as const

const verdict = z.enum(['performed', 'middle', 'underperformed', 'too_early', 'no_date', 'no_baseline'])

const topicVideo = z.strictObject({
  id: longText,
  topicId: shortText,
  secondaryTopicIds: listOf(shortText, MAXIMUM_SECONDARY_TOPICS),
  source: z.enum(['record', 'search_result']),
  title: shortText,
  channelName: shortText,
  channelId: longText.nullable(),
  language,
  views: count.nullable(),
  subscribers: count.nullable(),
  publishedAt: day.nullable(),
  isDateApproximate: z.boolean(),
  durationSeconds: measure.nullable(),
  viewsPerDay: measure.nullable(),
  timesChannelMedian: measure.nullable(),
  viewsPerSubscriber: measure.nullable(),
  likesPerThousandViews: measure.nullable(),
  commentsPerThousandViews: measure.nullable(),
  type: videoType.nullable(),
  hook: longText.nullable(),
  about: longText.nullable(),
  aboutSource: z.enum(['summary', 'description']).nullable(),
  verdict,
})

const languageStats = z.strictObject({
  language: z.enum(STATS_LANGUAGES),
  videos: count,
  medianViews: measure.nullable(),
  medianViewsPerDay: measure.nullable(),
  medianViewsPerDaySample: count,
})

const topic = z.strictObject({
  id: shortText,
  name: shortText,
  scope: longText,
  reading: z
    .strictObject({
      text: longText,
      certainty,
      videoIds: listOf(longText, MAXIMUM_READING_VIDEOS).min(1),
    })
    .nullable(),
  videos: count,
  channels: count,
  languages: z
    .array(languageStats)
    .length(STATS_LANGUAGES.length)
    .refine(
      (stats) => new Set(stats.map((item) => item.language)).size === STATS_LANGUAGES.length,
      'languages must have pt and en once each',
    ),
  medianTimesChannel: measure.nullable(),
  timesChannelSample: count,
  verdicts: z.record(verdict, count),
})

const topicsFields = z.strictObject({
  topics: identifiedListOf(topic).max(MAXIMUM_TOPICS),
  videos: identifiedListOf(topicVideo),
  offTopicVideos: count,
  officialVideos: count,
})

type CheckedTopics = z.infer<typeof topicsFields>

function refuse(context: z.RefinementCtx, path: (string | number)[], message: string) {
  context.addIssue({ code: 'custom', path, message })
}

function checkVideoTopics(data: CheckedTopics, context: z.RefinementCtx) {
  const topicIds = new Set(data.topics.map((item) => item.id))

  data.videos.forEach((video, index) => {
    if (!topicIds.has(video.topicId)) {
      refuse(context, ['videos', index, 'topicId'], `unknown topic: ${video.topicId}`)
    }

    video.secondaryTopicIds.forEach((topicId, position) => {
      if (!topicIds.has(topicId)) {
        refuse(context, ['videos', index, 'secondaryTopicIds', position], `unknown topic: ${topicId}`)
      }
    })
  })
}

function checkTopicTotals(data: CheckedTopics, context: z.RefinementCtx) {
  const topicIdByVideoId = new Map(data.videos.map((video) => [video.id, video.topicId]))

  data.topics.forEach((item, index) => {
    const listedVideos = data.videos.filter((video) => video.topicId === item.id).length
    const countedVerdicts = Object.values(item.verdicts).reduce((total, amount) => total + amount, 0)

    if (item.videos !== listedVideos) {
      refuse(context, ['topics', index, 'videos'], `the topic lists ${listedVideos} videos`)
    }

    if (countedVerdicts !== item.videos) {
      refuse(context, ['topics', index, 'verdicts'], 'verdicts must add up to videos')
    }

    item.reading?.videoIds.forEach((videoId, position) => {
      if (topicIdByVideoId.get(videoId) !== item.id) {
        refuse(context, ['topics', index, 'reading', 'videoIds', position], `not a video of this topic: ${videoId}`)
      }
    })
  })
}

export const youtubeTopicsSchema = topicsFields.superRefine((data, context) => {
  checkVideoTopics(data, context)
  checkTopicTotals(data, context)
})
