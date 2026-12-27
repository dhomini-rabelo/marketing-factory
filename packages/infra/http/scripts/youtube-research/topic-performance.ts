import type {
  YoutubeTopicLanguageStats,
  YoutubeTopicVerdict,
  YoutubeTopicVideo,
} from '@domain/competitor-analysis'
import { median } from './values'

const MINIMUM_CHANNEL_LIST = 10
const MINIMUM_AGE_FOR_DAILY_VIEWS = 7
const MAXIMUM_APPROXIMATE_AGE = 365
const MINIMUM_AGE_TO_JUDGE = 60
const MINIMUM_VIEWS_TO_PERFORM = 1000
const PERFORMED_TIMES_CHANNEL_MEDIAN = 3
const PERFORMED_VIEWS_PER_SUBSCRIBER = 0.5
const UNDERPERFORMED_TIMES_CHANNEL_MEDIAN = 1
const UNDERPERFORMED_VIEWS_PER_SUBSCRIBER = 0.2
const MINIMUM_VIDEOS_FOR_LANGUAGE_MEDIAN = 3
const MINIMUM_VIDEOS_FOR_CHANNEL_MEDIAN = 5
const STATS_LANGUAGES = ['pt', 'en'] as const
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000

export type PerformanceInput = {
  views: number | null
  subscribers: number | null
  publishedAt: string | null
  isDateApproximate: boolean
  channelList: { size: number; medianViews: number } | null
  likes: number | null
  comments: number | null
}

export type VideoPerformance = Pick<
  YoutubeTopicVideo,
  | 'viewsPerDay'
  | 'timesChannelMedian'
  | 'viewsPerSubscriber'
  | 'likesPerThousandViews'
  | 'commentsPerThousandViews'
  | 'verdict'
>

function ratio(value: number | null, base: number | null, scale = 1) {
  if (value === null || !base) {
    return null
  }

  return Math.round((value * scale * 100) / base) / 100
}

export function ageInDays(publishedAt: string, referenceDay: string) {
  return Math.round((Date.parse(referenceDay) - Date.parse(publishedAt)) / DAY_IN_MILLISECONDS)
}

function viewsPerDay({ views, isDateApproximate }: PerformanceInput, age: number | null) {
  if (age === null || age < MINIMUM_AGE_FOR_DAILY_VIEWS) {
    return null
  }

  const isTooRough = isDateApproximate && age >= MAXIMUM_APPROXIMATE_AGE

  return isTooRough ? null : ratio(views, age)
}

function judge(
  views: number | null,
  timesChannelMedian: number | null,
  viewsPerSubscriber: number | null,
  age: number | null,
): YoutubeTopicVerdict {
  if (timesChannelMedian === null && viewsPerSubscriber === null) {
    return 'no_baseline'
  }

  if (age === null) {
    return 'no_date'
  }

  if (age < MINIMUM_AGE_TO_JUDGE) {
    return 'too_early'
  }

  const isAboveChannel = timesChannelMedian !== null && timesChannelMedian > PERFORMED_TIMES_CHANNEL_MEDIAN
  const isAboveSubscribers = viewsPerSubscriber !== null && viewsPerSubscriber > PERFORMED_VIEWS_PER_SUBSCRIBER

  if ((views ?? 0) >= MINIMUM_VIEWS_TO_PERFORM && (isAboveChannel || isAboveSubscribers)) {
    return 'performed'
  }

  const isLowForChannel = timesChannelMedian === null || timesChannelMedian <= UNDERPERFORMED_TIMES_CHANNEL_MEDIAN
  const isLowForSubscribers =
    viewsPerSubscriber === null || viewsPerSubscriber < UNDERPERFORMED_VIEWS_PER_SUBSCRIBER

  return isLowForChannel && isLowForSubscribers ? 'underperformed' : 'middle'
}

export function measurePerformance(input: PerformanceInput, referenceDay: string): VideoPerformance {
  const { views, subscribers, publishedAt, channelList, likes, comments } = input
  const age = publishedAt ? ageInDays(publishedAt, referenceDay) : null
  const hasEnoughList = channelList !== null && channelList.size >= MINIMUM_CHANNEL_LIST
  const timesChannelMedian = hasEnoughList ? ratio(views, channelList.medianViews) : null
  const viewsPerSubscriber = ratio(views, subscribers)

  return {
    viewsPerDay: viewsPerDay(input, age),
    timesChannelMedian,
    viewsPerSubscriber,
    likesPerThousandViews: ratio(likes, views, 1000),
    commentsPerThousandViews: ratio(comments, views, 1000),
    verdict: judge(views, timesChannelMedian, viewsPerSubscriber, age),
  }
}

function measured(values: (number | null)[]) {
  return values.filter((value) => value !== null)
}

function medianFrom(values: number[], minimum: number) {
  return values.length < minimum ? null : median(values)
}

function summarizeLanguage(
  videos: YoutubeTopicVideo[],
  language: YoutubeTopicLanguageStats['language'],
): YoutubeTopicLanguageStats {
  const inLanguage = videos.filter((video) => video.language === language)
  const views = measured(inLanguage.map((video) => video.views))
  const dailyViews = measured(inLanguage.map((video) => video.viewsPerDay))

  return {
    language,
    videos: inLanguage.length,
    medianViews: medianFrom(views, MINIMUM_VIDEOS_FOR_LANGUAGE_MEDIAN),
    medianViewsPerDay: medianFrom(dailyViews, MINIMUM_VIDEOS_FOR_LANGUAGE_MEDIAN),
    medianViewsPerDaySample: dailyViews.length,
  }
}

export function summarizeTopicVideos(videos: YoutubeTopicVideo[]) {
  const timesChannel = measured(videos.map((video) => video.timesChannelMedian))
  const verdicts: Record<YoutubeTopicVerdict, number> = {
    performed: 0,
    middle: 0,
    underperformed: 0,
    too_early: 0,
    no_date: 0,
    no_baseline: 0,
  }

  for (const video of videos) {
    verdicts[video.verdict] += 1
  }

  return {
    videos: videos.length,
    channels: new Set(videos.map((video) => video.channelId ?? video.channelName)).size,
    languages: STATS_LANGUAGES.map((language) => summarizeLanguage(videos, language)),
    medianTimesChannel: medianFrom(timesChannel, MINIMUM_VIDEOS_FOR_CHANNEL_MEDIAN),
    timesChannelSample: timesChannel.length,
    verdicts,
  }
}
