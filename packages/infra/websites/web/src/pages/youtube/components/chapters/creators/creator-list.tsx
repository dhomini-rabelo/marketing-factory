import type { YoutubeCreator } from '@/api/models/youtube-research'
import { formatCalendarDate } from '@/layout/utils/format-calendar-date'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { formatCount } from '@/pages/seo/utils/format-count'
import { ExternalLink } from '@/layout/components/common/external-link'
import { CREATOR_TYPE_LABELS } from '@/pages/youtube/utils/creator-labels'
import { LANGUAGE_LABELS } from '@/pages/youtube/utils/youtube-labels'

export function CreatorList({ creators }: { creators: YoutubeCreator[] }) {
  return (
    <ul className="grid gap-x-5 gap-y-3 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
      {creators.map((creator) => (
        <li
          key={creator.channelId}
          data-creator={creator.name}
          className="grid min-w-0 content-start gap-0.5 text-[13px] [overflow-wrap:anywhere]"
        >
          <p>
            <ExternalLink href={creator.url}>{creator.name}</ExternalLink>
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
          {creator.commercialNotes && (
            <p className="text-[12.5px] text-ink-2">
              <b className="font-semibold text-attention">Relação comercial: </b>
              {creator.commercialNotes}
            </p>
          )}
          {creator.evidenceUrl && (
            <p className="text-[12px]">
              <ExternalLink href={creator.evidenceUrl}>ver um vídeo do canal</ExternalLink>
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}
