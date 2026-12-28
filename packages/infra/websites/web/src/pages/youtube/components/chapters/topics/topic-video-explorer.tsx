import { useState } from 'react'
import type { YoutubeTopicVideo } from '@/api/models/youtube-research-topics'
import { DataTable } from '@/layout/components/research/data-table'
import { ShowMoreButton } from '@/layout/components/research/show-more-button'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { TopicVideoControls } from '@/pages/youtube/components/chapters/topics/topic-video-controls'
import { TopicVideoRow } from '@/pages/youtube/components/chapters/topics/topic-video-row'
import {
  COLLAPSED_TOPIC_VIDEOS,
  findNextVideoLimit,
  selectTopicVideos,
  type TopicVerdictFilter,
  type TopicVideoSelection,
} from '@/pages/youtube/utils/topic-video-order'

const COLUMNS = ['Vídeo', 'Visualizações', 'Contra o canal', 'Curtidas e comentários', 'Data', 'Resultado']

const EMPTY_MESSAGES: Record<TopicVerdictFilter, string> = {
  all: 'Nenhum vídeo deste tema com esse filtro.',
  performed: 'Nenhum vídeo deste tema rendeu entre os que dá para comparar.',
  underperformed: 'Nenhum vídeo deste tema deixou de render entre os que dá para comparar.',
}

type TopicVideoExplorerProps = {
  topicName: string
  videos: YoutubeTopicVideo[]
  topicNames: Map<string, string>
}

export function TopicVideoExplorer({ topicName, videos, topicNames }: TopicVideoExplorerProps) {
  const [selection, setSelection] = useState<TopicVideoSelection>({ verdict: 'all', language: 'all', order: 'performance' })
  const [videoLimit, setVideoLimit] = useState(COLLAPSED_TOPIC_VIDEOS)
  const selectedVideos = selectTopicVideos(videos, selection)
  const visibleVideos = selectedVideos.slice(0, videoLimit)
  const hiddenVideosCount = selectedVideos.length - visibleVideos.length
  const isFullyOpen = selectedVideos.length > COLLAPSED_TOPIC_VIDEOS && hiddenVideosCount === 0
  const nextBatchCount = Math.min(findNextVideoLimit(videoLimit), selectedVideos.length) - visibleVideos.length
  const isListCut = videoLimit > COLLAPSED_TOPIC_VIDEOS && hiddenVideosCount > 0

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <TopicVideoControls selection={selection} onChange={setSelection} />
      {selectedVideos.length === 0 ? (
        <p className="text-[13px] text-ink-3">{EMPTY_MESSAGES[selection.verdict]}</p>
      ) : (
        <DataTable label={`Vídeos: ${topicName}`} columns={COLUMNS}>
          {visibleVideos.map((video) => (
            <TopicVideoRow key={video.id} video={video} topicNames={topicNames} />
          ))}
        </DataTable>
      )}
      <ShowMoreButton
        hiddenCount={isFullyOpen ? selectedVideos.length - COLLAPSED_TOPIC_VIDEOS : nextBatchCount}
        isExpanded={isFullyOpen}
        onClick={() => setVideoLimit(isFullyOpen ? COLLAPSED_TOPIC_VIDEOS : findNextVideoLimit)}
      />
      {isListCut && (
        <p className="text-[12px] text-ink-3">
          {formatNumber(visibleVideos.length)} de {formatNumber(selectedVideos.length)}, na ordem escolhida
        </p>
      )}
    </div>
  )
}
