import type { Certainty } from '@domain/competitor-analysis/enterprise/entities/research'
import type {
  YoutubeLanguage,
  YoutubeVideoType,
} from '@domain/competitor-analysis/enterprise/entities/youtube-research'

export type YoutubeTopicVerdict =
  | 'performed' | 'middle' | 'underperformed' | 'too_early' | 'no_date' | 'no_baseline'

export type YoutubeTopicVideo = {
  id: string
  topicId: string
  secondaryTopicIds: string[]
  source: 'record' | 'search_result'
  title: string
  channelName: string
  channelId: string | null
  language: YoutubeLanguage
  views: number | null
  subscribers: number | null
  publishedAt: string | null
  isDateApproximate: boolean
  durationSeconds: number | null
  viewsPerDay: number | null
  timesChannelMedian: number | null
  viewsPerSubscriber: number | null
  likesPerThousandViews: number | null
  commentsPerThousandViews: number | null
  type: YoutubeVideoType | null
  hook: string | null
  about: string | null
  aboutSource: 'summary' | 'description' | null
  verdict: YoutubeTopicVerdict
}

export type YoutubeTopicLanguageStats = {
  language: 'pt' | 'en'
  videos: number
  medianViews: number | null
  medianViewsPerDay: number | null
  medianViewsPerDaySample: number
}

export type YoutubeTopic = {
  id: string
  name: string
  scope: string
  reading: { text: string; certainty: Certainty; videoIds: string[] } | null
  videos: number
  channels: number
  languages: YoutubeTopicLanguageStats[]
  medianTimesChannel: number | null
  timesChannelSample: number
  verdicts: Record<YoutubeTopicVerdict, number>
}

export type YoutubeTopics = {
  topics: YoutubeTopic[]
  videos: YoutubeTopicVideo[]
  offTopicVideos: number
  officialVideos: number
}
