import type { YoutubeTopics } from '@/api/models/youtube-research-topics'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { buildTopicGaps } from '@/pages/youtube/utils/topic-overview'

export function TopicsSampleNote({ topics }: { topics: YoutubeTopics }) {
  const { videos, searchResultOnly } = buildTopicGaps(topics)

  return (
    <p className="text-[12px] text-ink-2">
      O capítulo Temas conta {formatNumber(videos)} {videos === 1 ? 'vídeo' : 'vídeos'}, sem os dos canais oficiais.
      {searchResultOnly > 0 &&
        ` Desses, ${formatNumber(searchResultOnly)} ${searchResultOnly === 1 ? 'só apareceu' : 'só apareceram'} no resultado da busca, sem a ficha completa.`}
    </p>
  )
}
