import { useParams } from 'react-router'
import { XEmptyChannel } from '@/pages/x/components/states/x-empty-channel'
import { useXCollectAccess } from '@/pages/x/hooks/use-x-collect-access'

export function XEmpty() {
  const { projectId = '' } = useParams()
  const { state } = useXCollectAccess(projectId)

  return (
    <div className="mt-5 grid gap-3">
      <p className="text-[13.5px] text-ink-2">Nenhuma pesquisa avançada do X gravada ainda.</p>
      {state.isFetched && (
        <div className="max-w-2xl">
          <XEmptyChannel />
        </div>
      )}
    </div>
  )
}
