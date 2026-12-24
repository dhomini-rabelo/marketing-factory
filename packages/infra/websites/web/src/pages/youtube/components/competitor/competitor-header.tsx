import { useContext } from 'react'
import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { useSeoTab } from '@/pages/seo/contexts/seo-tab-context'
import { formatSeoDate } from '@/pages/seo/utils/format-seo-date'
import { SEO_OVERVIEW_TAB } from '@/pages/seo/utils/seo-tab'
import { EmbeddedDetailContext } from '@/pages/youtube/components/competitor/embedded-detail-context'
import { ExternalLink } from '@/pages/youtube/components/external-link'
import { formatCoverage } from '@/pages/youtube/utils/competitor-videos'

type CompetitorHeaderProps = {
  competitor: YoutubeCompetitor
  collectedAt: string
}

export function CompetitorHeader({ competitor, collectedAt }: CompetitorHeaderProps) {
  const { actions } = useSeoTab()
  const isEmbedded = useContext(EmbeddedDetailContext)

  return (
    <div data-secao="cabecalho-concorrente" className="mt-2.5 flex items-center gap-3.5 rounded-3 bg-card px-4 py-2 shadow-1">
      {!isEmbedded && <h2 className="text-[17px] font-bold">{competitor.name}</h2>}
      <div className="flex flex-1 flex-wrap gap-x-3 text-xs text-ink-3">
        <ExternalLink href={competitor.channelUrl}>canal no YouTube</ExternalLink>
        <span>
          Coletada em <b className="text-ink-2">{formatSeoDate(collectedAt)}</b>
        </span>
        <span>{formatCoverage(competitor)}</span>
      </div>
      {!isEmbedded && (
        <button type="button" className="text-xs font-semibold text-brand" onClick={() => actions.setActiveTab(SEO_OVERVIEW_TAB)}>
          voltar à visão geral
        </button>
      )}
    </div>
  )
}
