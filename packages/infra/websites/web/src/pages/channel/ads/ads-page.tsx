import { useParams } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { PageTitle } from '@/layout/components/common/page-title'
import { useChannelData } from '@/layout/hooks/api/use-channel-data'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useDocumentsData } from '@/layout/hooks/api/use-documents-data'
import { AdsAnalysisResult } from '@/pages/channel/ads/components/ads-analysis-result'
import { AdsCollectionDocuments } from '@/pages/channel/ads/components/ads-collection-documents'
import { AdsResearchPromptPanel } from '@/pages/channel/ads/components/research-prompts/ads-research-prompt-panel'
import { ChannelError } from '@/pages/channel/components/channel-error'
import { ChannelLoading } from '@/pages/channel/components/channel-loading'

export function AdsPage() {
  const { projectId = '' } = useParams()
  const channelRequest = useChannelData({ projectId, channel: Channel.ADS, enabled: true })
  const competitorsRequest = useCompetitorsData(projectId)
  const documentsRequest = useDocumentsData(projectId)
  const { data: analysis, isLoading, isFetching, isError } = channelRequest.state
  const documents = documentsRequest.state.data

  if (isLoading || !competitorsRequest.state.isFetched) {
    return (
      <>
        <PageTitle channelName="Anúncios" />
        <div className="px-9 pb-10 pt-7">
          <ChannelLoading />
        </div>
      </>
    )
  }

  if (isError) {
    return (
      <>
        <PageTitle channelName="Anúncios" />
        <div className="px-9 pb-10 pt-7">
          <ChannelError onRetry={() => channelRequest.actions.refetch()} isRetrying={isFetching} />
        </div>
      </>
    )
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-5 pb-10">
      <PageTitle channelName="Anúncios" />
      <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-5 px-9">
        <AdsResearchPromptPanel analysis={analysis ?? null} />
        {analysis ? (
          <AdsAnalysisResult analysis={analysis} competitors={competitorsRequest.state.data?.competitors ?? []} />
        ) : (
          <p className="text-sm text-ink-2">Nenhuma pesquisa de Anúncios gravada ainda.</p>
        )}
        {documents && <AdsCollectionDocuments projectId={projectId} documents={documents} />}
      </div>
    </div>
  )
}
