import type { YoutubeCommercialSignal, YoutubeCreator, YoutubeTone } from '@/api/models/youtube-research'
import { cn } from '@/layout/utils/styles'
import { formatCalendarDate } from '@/layout/utils/format-calendar-date'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { CELL_CLASS, HEAD_CELL_CLASS, NUMBER_CELL_CLASS, NUMBER_HEAD_CELL_CLASS } from '@/pages/seo/utils/table-styles'
import type { MentionVideo } from '@/pages/youtube/components/competitor/mention-videos'
import { ExternalLink } from '@/layout/components/common/external-link'
import { buildVideoUrl } from '@/pages/youtube/utils/format-youtube-values'
import { LANGUAGE_LABELS, VIDEO_TYPE_LABELS } from '@/pages/youtube/utils/youtube-labels'

export const TONE_LABELS: Record<YoutubeTone, string> = {
  positive: 'A favor',
  neutral: 'Neutro',
  mixed: 'Dividido',
  negative: 'Contra',
}

const TONE_CLASSES: Record<YoutubeTone, string> = {
  positive: 'text-support',
  neutral: 'text-ink-3',
  mixed: 'text-attention',
  negative: 'text-accent',
}

const COMMERCIAL_LABELS: Record<YoutubeCommercialSignal, string> = {
  none: 'sem sinal',
  affiliate: 'link de afiliado',
  own_product: 'produto do próprio canal',
  sponsored: 'patrocinado',
}

type MentionTableProps = {
  mentions: MentionVideo[]
  creators: YoutubeCreator[]
}

export function MentionTable({ mentions, creators }: MentionTableProps) {
  const channelUrls = new Map(creators.map((creator) => [creator.channelId, creator.url]))

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-[13px]">
        <thead>
          <tr>
            <th scope="col" className={`${HEAD_CELL_CLASS} w-[42%]`}>Vídeo e canal</th>
            <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Visualizações</th>
            <th scope="col" className={HEAD_CELL_CLASS}>Tom</th>
            <th scope="col" className={HEAD_CELL_CLASS}>Veredito sobre a marca</th>
            <th scope="col" className={HEAD_CELL_CLASS}>Publicidade</th>
          </tr>
        </thead>
        <tbody>
          {mentions.map(({ video, tone, verdict }) => (
            <tr key={video.id} data-video={video.id}>
              <td className={`${CELL_CLASS} [overflow-wrap:anywhere]`}>
                <ExternalLink href={buildVideoUrl(video.id)}>{video.title}</ExternalLink>
                <small className="block text-[11.5px] text-ink-3">
                  <ExternalLink href={channelUrls.get(video.channelId) ?? `https://www.youtube.com/channel/${video.channelId}`}>
                    {video.channelName}
                  </ExternalLink>
                  {' · '}
                  {[
                    LANGUAGE_LABELS[video.language],
                    VIDEO_TYPE_LABELS[video.type],
                    video.publishedAt ? formatCalendarDate(video.publishedAt) : 'data não medida',
                    video.basis === 'metadata' ? 'classificado sem ouvir o vídeo' : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </small>
              </td>
              <td className={NUMBER_CELL_CLASS}>{formatNumber(video.views)}</td>
              <td className={cn(CELL_CLASS, 'whitespace-nowrap font-bold', TONE_CLASSES[tone])}>{TONE_LABELS[tone]}</td>
              <td className={cn(CELL_CLASS, 'first-letter:uppercase')}>{verdict ?? <span className="text-ink-3">sem veredito</span>}</td>
              <td className={CELL_CLASS}>{COMMERCIAL_LABELS[video.commercialSignal]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
