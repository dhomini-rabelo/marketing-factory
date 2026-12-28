import { useParams } from 'react-router'
import { useXRoundsData } from '@/layout/hooks/api/use-x-rounds-data'
import { XCollectPanel } from '@/pages/x/components/header/x-collect-panel'
import { XError } from '@/pages/x/components/states/x-error'
import { XLoading } from '@/pages/x/components/states/x-loading'
import { XRoundContent } from '@/pages/x/components/x-round-content'

export function XContent() {
  const { projectId = '' } = useParams()
  const roundsRequest = useXRoundsData({ projectId, enabled: true })

  if (roundsRequest.state.isLoading) {
    return <XLoading />
  }

  if (roundsRequest.state.isError) {
    return <XError onRetry={() => roundsRequest.actions.refetch()} />
  }

  return (
    <>
      <div className="mt-4">
        <XCollectPanel />
      </div>
      <XRoundContent rounds={roundsRequest.state.data ?? []} />
    </>
  )
}
