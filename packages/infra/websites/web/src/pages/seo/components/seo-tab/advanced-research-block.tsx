import { useParams } from 'react-router'
import { useSeoRoundsData } from '@/layout/hooks/api/use-seo-rounds-data'
import { SeoCollectPanel } from '@/pages/seo/components/seo-collect/seo-collect-panel'
import { SeoContent } from '@/pages/seo/components/seo-content'
import { SeoTabProvider } from '@/pages/seo/components/seo-tab-provider'
import { SeoBlock } from '@/pages/seo/components/seo-tab/seo-block'

export function AdvancedResearchBlock() {
  const { projectId = '' } = useParams()
  const roundsRequest = useSeoRoundsData(projectId)
  const hasRounds = !roundsRequest.state.isError && Boolean(roundsRequest.state.data?.length)

  return (
    <SeoBlock
      id="pesquisa-avancada"
      title="Pesquisa avançada"
      description="Rodada de SEO por concorrente: conteúdo investigado, comparativos e amostra. Escolha a visão geral ou um concorrente."
    >
      {hasRounds && <SeoCollectPanel />}
      {hasRounds && <h2 className="sr-only">Rodada da pesquisa</h2>}
      <SeoTabProvider>
        <SeoContent />
      </SeoTabProvider>
    </SeoBlock>
  )
}
