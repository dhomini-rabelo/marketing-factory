import { useState } from 'react'
import type { YoutubeTopicVideo } from '@/api/models/youtube-research-topics'
import { DataTable } from '@/layout/components/research/data-table'
import { ShowMoreButton } from '@/layout/components/research/show-more-button'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { TopicVideoControls } from '@/pages/youtube/components/chapters/topics/topic-video-controls'
import { TopicVideoRow } from '@/pages/youtube/components/chapters/topics/topic-video-row'
import {
  COLLAPSED_TOPIC_VIDEOS,
  EXPANDED_TOPIC_VIDEOS,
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
  const [isExpanded, setIsExpanded] = useState(false)
  const selectedVideos = selectTopicVideos(videos, selection)
  const reachableVideos = selectedVideos.slice(0, EXPANDED_TOPIC_VIDEOS)
  const visibleVideos = isExpanded ? reachableVideos : reachableVideos.slice(0, COLLAPSED_TOPIC_VIDEOS)
  const isListCut = isExpanded && selectedVideos.length > EXPANDED_TOPIC_VIDEOS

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
        hiddenCount={Math.max(reachableVideos.length - COLLAPSED_TOPIC_VIDEOS, 0)}
        isExpanded={isExpanded}
        onClick={() => setIsExpanded((current) => !current)}
      />
      {isListCut && (
        <p className="text-[12px] text-ink-3">
          {EXPANDED_TOPIC_VIDEOS} de {formatNumber(selectedVideos.length)}, na ordem escolhida
        </p>
      )}
    </div>
  )
}
