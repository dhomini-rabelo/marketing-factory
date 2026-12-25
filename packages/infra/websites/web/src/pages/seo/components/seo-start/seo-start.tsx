import { useParams } from 'react-router'
import { CompetitorApproval } from '@/api/models/competitor'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useSeoRoundsData } from '@/layout/hooks/api/use-seo-rounds-data'
import { SeoStartLocked } from '@/pages/seo/components/seo-start/seo-start-locked'
import { SeoStartReady } from '@/pages/seo/components/seo-start/seo-start-ready'
import { SEO_START_ID } from '@/pages/seo/utils/seo-start'

export function SeoStart() {
  const { projectId = '' } = useParams()
  const roundsRequest = useSeoRoundsData(projectId)
  const competitorsRequest = useCompetitorsData(projectId)
  const hasNoRound = !roundsRequest.state.isError && roundsRequest.state.data?.length === 0

  if (!hasNoRound || competitorsRequest.state.isLoading) return null

  const isApproved = competitorsRequest.state.data?.approval === CompetitorApproval.APPROVED

  return (
    <section id={SEO_START_ID} aria-labelledby={`${SEO_START_ID}-title`} className="mx-9 mt-5 grid scroll-mt-4 gap-3">
      <header className="flex flex-wrap items-baseline gap-x-2.5 border-b-2 border-ink pb-1.5">
        <h2 id={`${SEO_START_ID}-title`} className="font-brand text-[22px] font-extrabold leading-tight tracking-[-0.02em]">
          Comece pela pesquisa de SEO
        </h2>
        <p className="text-[12.5px] text-ink-3">ainda não há rodada</p>
      </header>
      {isApproved ? <SeoStartReady /> : <SeoStartLocked />}
    </section>
  )
}
