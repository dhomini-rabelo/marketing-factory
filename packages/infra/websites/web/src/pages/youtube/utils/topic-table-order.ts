import type { YoutubeTopic } from '@/api/models/youtube-research-topics'
import { countJudged } from '@/pages/youtube/utils/topic-overview'

export const TOPIC_SORT_COLUMNS = ['Vídeos', 'Renderam', 'Contra o normal do canal'] as const

export type TopicSortColumn = (typeof TOPIC_SORT_COLUMNS)[number]

type TopicComparison = (first: YoutubeTopic, second: YoutubeTopic) => number

const TOPIC_COMPARISONS: Record<TopicSortColumn, TopicComparison> = {
  Vídeos: (first, second) => second.videos - first.videos,
  Renderam: (first, second) =>
    second.verdicts.performed - first.verdicts.performed || countJudged(first.verdicts) - countJudged(second.verdicts),
  'Contra o normal do canal': (first, second) =>
    (second.medianTimesChannel ?? -1) - (first.medianTimesChannel ?? -1),
}

export function sortTopics(topics: YoutubeTopic[], column: TopicSortColumn): YoutubeTopic[] {
  return [...topics].sort(TOPIC_COMPARISONS[column])
}
