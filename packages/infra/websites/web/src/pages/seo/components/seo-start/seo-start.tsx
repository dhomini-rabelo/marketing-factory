import { useParams } from 'react-router'
import { useSeoRoundsData } from '@/layout/hooks/api/use-seo-rounds-data'
import { SeoCollectPanel } from '@/pages/seo/components/seo-collect/seo-collect-panel'
import { SEO_START_ID } from '@/pages/seo/utils/seo-start'

export function SeoStart() {
  const { projectId = '' } = useParams()
  const roundsRequest = useSeoRoundsData(projectId)
  const hasNoRound = !roundsRequest.state.isError && roundsRequest.state.data?.length === 0

  if (!hasNoRound) return null

  return (
    <div id={SEO_START_ID} className="mx-9 mt-5 scroll-mt-4">
      <SeoCollectPanel />
    </div>
  )
}
