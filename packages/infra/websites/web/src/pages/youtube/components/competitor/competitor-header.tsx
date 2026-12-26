import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { formatSeoDate } from '@/pages/seo/utils/format-seo-date'
import { ExternalLink } from '@/layout/components/common/external-link'
import { formatCoverage } from '@/pages/youtube/utils/competitor-videos'

type CompetitorHeaderProps = {
  competitor: YoutubeCompetitor
  collectedAt: string
}

export function CompetitorHeader({ competitor, collectedAt }: CompetitorHeaderProps) {
  return (
    <div data-secao="cabecalho-concorrente" className="mt-2.5 flex items-center gap-3.5 rounded-3 bg-card px-4 py-2 shadow-1">
      <div className="flex flex-1 flex-wrap gap-x-3 text-xs text-ink-3">
        {competitor.channelUrl !== null && <ExternalLink href={competitor.channelUrl}>canal no YouTube</ExternalLink>}
        <span>
          Coletada em <b className="text-ink-2">{formatSeoDate(collectedAt)}</b>
        </span>
        <span>{formatCoverage(competitor)}</span>
      </div>
    </div>
  )
}
