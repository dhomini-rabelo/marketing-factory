import type { YoutubeResearch } from '@/api/models/youtube-research'
import type { YoutubeTopics } from '@/api/models/youtube-research-topics'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { TopicsSampleNote } from '@/pages/youtube/components/chapters/summary/topics-sample-note'

const SAMPLE_LABELS: Record<keyof YoutubeResearch['sample'], string> = {
  searches: 'buscas feitas',
  suggestionQueries: 'consultas ao completar da busca',
  videosRead: 'vídeos lidos',
  videosOnTopic: 'vídeos do tema',
  videosWithTranscript: 'analisados com a fala transcrita',
  officialVideos: 'vídeos dos canais oficiais',
  commentsAnalyzed: 'comentários analisados',
  commentedVideos: 'vídeos com comentários lidos',
}

const SAMPLE_LABELS_WITH_TOPICS: typeof SAMPLE_LABELS = {
  ...SAMPLE_LABELS,
  videosRead: 'vídeos com ficha completa',
  videosOnTopic: 'com ficha completa e do assunto, oficiais incluídos',
  officialVideos: 'vídeos na lista dos canais oficiais',
}

export function SampleCounts({ sample, topics }: { sample: YoutubeResearch['sample']; topics?: YoutubeTopics }) {
  const labels = topics ? SAMPLE_LABELS_WITH_TOPICS : SAMPLE_LABELS
  const keys = Object.keys(SAMPLE_LABELS) as (keyof YoutubeResearch['sample'])[]

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
      <h4 className="text-[13px] font-bold">No YouTube</h4>
      <dl className="grid gap-1 text-[12.5px]">
        {keys.map((key) => (
          <div key={key} className="flex justify-between gap-3 border-t border-line pt-1">
            <dt className="text-ink-2">{labels[key]}</dt>
            <dd className="font-bold tabular-nums">{formatNumber(sample[key])}</dd>
          </div>
        ))}
      </dl>
      {topics && <TopicsSampleNote topics={topics} />}
    </div>
  )
}
