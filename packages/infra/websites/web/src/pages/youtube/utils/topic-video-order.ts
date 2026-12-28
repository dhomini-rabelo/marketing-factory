import type { YoutubeTopicVerdict, YoutubeTopicVideo } from '@/api/models/youtube-research-topics'

export const COLLAPSED_TOPIC_VIDEOS = 5
export const EXPANDED_TOPIC_VIDEOS = 25

export type TopicVideoOrder = 'performance' | 'views' | 'viewsPerDay' | 'recent'
export type TopicVerdictFilter = 'all' | 'performed' | 'underperformed'
export type TopicLanguageFilter = 'all' | 'pt' | 'en'

export type TopicVideoSelection = {
  verdict: TopicVerdictFilter
  language: TopicLanguageFilter
  order: TopicVideoOrder
}

export const TOPIC_VIDEO_ORDER_LABELS: Record<TopicVideoOrder, string> = {
  performance: 'Desempenho',
  views: 'Visualizações',
  viewsPerDay: 'Visualizações por dia',
  recent: 'Mais recentes',
}

const VERDICT_RANKS: Record<YoutubeTopicVerdict, number> = {
  performed: 0,
  middle: 1,
  underperformed: 2,
  too_early: 3,
  no_date: 4,
  no_baseline: 5,
}

type VideoComparison = (first: YoutubeTopicVideo, second: YoutubeTopicVideo) => number

function compareHighestFirst(first: number | null, second: number | null): number {
  if (first === null || second === null) return Number(first === null) - Number(second === null)
  return second - first
}

const VIDEO_COMPARISONS: Record<TopicVideoOrder, VideoComparison> = {
  performance: (first, second) =>
    VERDICT_RANKS[first.verdict] - VERDICT_RANKS[second.verdict] ||
    compareHighestFirst(first.timesChannelMedian, second.timesChannelMedian) ||
    compareHighestFirst(first.viewsPerSubscriber, second.viewsPerSubscriber) ||
    compareHighestFirst(first.views, second.views),
  views: (first, second) => compareHighestFirst(first.views, second.views),
  viewsPerDay: (first, second) => compareHighestFirst(first.viewsPerDay, second.viewsPerDay),
  recent: (first, second) => (second.publishedAt ?? '').localeCompare(first.publishedAt ?? ''),
}

export function findNextVideoLimit(limit: number): number {
  return limit < EXPANDED_TOPIC_VIDEOS ? EXPANDED_TOPIC_VIDEOS : limit + EXPANDED_TOPIC_VIDEOS
}

export function selectTopicVideos(videos: YoutubeTopicVideo[], selection: TopicVideoSelection): YoutubeTopicVideo[] {
  return videos
    .filter((video) => selection.verdict === 'all' || video.verdict === selection.verdict)
    .filter((video) => selection.language === 'all' || video.language === selection.language)
    .sort(VIDEO_COMPARISONS[selection.order])
}
