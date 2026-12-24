import type { YoutubeResearch } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'

const SAMPLE_LABELS: Record<keyof YoutubeResearch['sample'], string> = {
  searches: 'buscas feitas',
  suggestionQueries: 'consultas ao completar da busca',
  videosRead: 'vídeos lidos',
  videosOnTopic: 'vídeos do tema',
  videosWithTranscript: 'analisados com a fala transcrita',
  officialVideos: 'vídeos dos canais oficiais',
  commentsAnalyzed: 'comentários analisados',
  commentedVideos: 'vídeos com comentários lidos',
  creatorsEvaluated: 'criadores avaliados a fundo',
}

export function SampleCounts({ sample }: { sample: YoutubeResearch['sample'] }) {
  const keys = Object.keys(SAMPLE_LABELS) as (keyof YoutubeResearch['sample'])[]

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
      <h4 className="text-[13px] font-bold">No YouTube</h4>
      <dl className="grid gap-1 text-[12.5px]">
        {keys.map((key) => (
          <div key={key} className="flex justify-between gap-3 border-t border-line pt-1">
            <dt className="text-ink-2">{SAMPLE_LABELS[key]}</dt>
            <dd className="font-bold tabular-nums">{formatNumber(sample[key])}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
