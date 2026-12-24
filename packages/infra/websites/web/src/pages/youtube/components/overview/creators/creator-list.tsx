import type { YoutubeCreator } from '@/api/models/youtube-research'
import { formatCalendarDate, formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { formatCount } from '@/pages/seo/utils/format-count'
import { ExternalLink } from '@/pages/youtube/components/external-link'
import { CREATOR_TYPE_LABELS, FIT_LABELS } from '@/pages/youtube/utils/creator-labels'
import { LANGUAGE_LABELS } from '@/pages/youtube/utils/youtube-labels'
import { cn } from '@/layout/utils/styles'

type CreatorListProps = {
  creators: YoutubeCreator[]
  className?: string
}

export function CreatorList({ creators, className }: CreatorListProps) {
  return (
    <ul className={cn('grid gap-3', className)}>
      {creators.map((creator) => (
        <li
          key={creator.channelId}
          data-creator={creator.name}
          className="grid min-w-0 content-start gap-0.5 text-[13px] [overflow-wrap:anywhere]"
        >
          <p>
            <ExternalLink href={creator.url}>{creator.name}</ExternalLink>
            <span className="ml-2 inline-block text-[11.5px] font-semibold text-ink-3 first-letter:uppercase">
              {creator.fit === null ? 'não avaliado a fundo' : FIT_LABELS[creator.fit]}
            </span>
          </p>
          <p className="text-[11.5px] text-ink-3">
            {creator.subscribers === null ? (
              <NotMeasured label="inscritos: não conferido" reason="O número não pôde ser conferido." />
            ) : (
              `${formatNumber(creator.subscribers)} inscritos`
            )}
            {' · '}
            {creator.typicalViews === null ? (
              <NotMeasured label="visualizações típicas: não medido" reason="Canal sem lista de vídeos coletada." />
            ) : (
              `${formatNumber(creator.typicalViews)} visualizações típicas`
            )}
            {` · ${LANGUAGE_LABELS[creator.language]} · `}
            {creator.country ?? <NotMeasured label="país não informado" reason="O canal não informa o país." />}
          </p>
          <p className="text-[11.5px] text-ink-3">
            {formatCount(creator.videosOnTopic, 'vídeo no tema', 'vídeos no tema')} com{' '}
            {formatNumber(creator.viewsOnTopic)} visualizações
            {creator.lastVideoAt && ` · último coletado em ${formatCalendarDate(creator.lastVideoAt)}`}
            {creator.type && ` · ${CREATOR_TYPE_LABELS[creator.type]}`}
          </p>
          {creator.niche && <p className="font-semibold first-letter:uppercase">{creator.niche}</p>}
          {creator.reason && <p className="text-[12.5px] leading-normal first-letter:uppercase">{creator.reason}</p>}
          {creator.commercialNotes && (
            <p className="text-[12.5px] text-ink-2">
              <b className="font-semibold text-attention">Relação comercial: </b>
              {creator.commercialNotes}
            </p>
          )}
          {creator.evidenceUrl && (
            <p className="text-[12px]">
              <ExternalLink href={creator.evidenceUrl}>ver o vídeo que sustenta</ExternalLink>
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}
