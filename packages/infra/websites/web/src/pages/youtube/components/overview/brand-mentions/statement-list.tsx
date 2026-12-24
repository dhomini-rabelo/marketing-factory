import type { YoutubeStatement, YoutubeThirdPartyVideo } from '@/api/models/youtube-research'
import { ExternalLink } from '@/pages/youtube/components/external-link'
import { formatBrand } from '@/pages/youtube/utils/format-brand'
import { buildVideoUrl } from '@/pages/youtube/utils/format-youtube-values'
import { LANGUAGE_LABELS, STATEMENT_KIND_LABELS } from '@/pages/youtube/utils/youtube-labels'

type StatementListProps = {
  statements: YoutubeStatement[]
  videos: YoutubeThirdPartyVideo[]
  competitorNames: string[]
  isGroupedByBrandAndKind?: boolean
}

export function StatementList({ statements, videos, competitorNames, isGroupedByBrandAndKind = false }: StatementListProps) {
  const titles = new Map(videos.map((video) => [video.id, video.title]))

  return (
    <ul className="grid gap-2.5">
      {statements.map((statement, index) => (
        <li key={index} className="border-t border-line pt-2 text-[12.5px] leading-normal">
          <p className="text-[11.5px] text-ink-3 first-letter:uppercase">
            {[
              isGroupedByBrandAndKind || statement.brand === null ? null : formatBrand(statement.brand, competitorNames),
              isGroupedByBrandAndKind ? null : STATEMENT_KIND_LABELS[statement.kind],
              statement.topic, LANGUAGE_LABELS[statement.language]]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <p className="first-letter:uppercase">{statement.text}</p>
          {statement.quote && <p className="text-ink-2 italic">“{statement.quote}”</p>}
          <ExternalLink href={buildVideoUrl(statement.videoId)}>{titles.get(statement.videoId) ?? 'Ver o vídeo'}</ExternalLink>
        </li>
      ))}
    </ul>
  )
}
