import { useParams } from 'react-router'
import { ModalDialog } from '@/layout/components/common/modal-dialog'
import { useSeoCompetitorData } from '@/layout/hooks/api/use-seo-competitor-data'
import { ComparisonsTable } from '@/pages/seo/components/overview/comparisons-table'
import { useSeoRoundId } from '@/pages/seo/hooks/use-seo-round-id'
import { readComparisons } from '@/pages/seo/utils/seo-comparisons'

type ComparisonsDialogProps = {
  competitorName: string
  onClose: () => void
}

export function ComparisonsDialog({ competitorName, onClose }: ComparisonsDialogProps) {
  const { projectId = '' } = useParams()
  const { state: roundIdState } = useSeoRoundId()
  const { state, actions } = useSeoCompetitorData({
    projectId,
    roundId: roundIdState.roundId,
    competitorName,
    enabled: true,
  })

  return (
    <ModalDialog title={`Comparações de ${competitorName}`} onClose={onClose}>
      {state.isLoading && <p role="status" className="text-ink-2">Carregando as comparações...</p>}
      {state.isError && (
        <div role="alert">
          <p className="font-semibold text-attention">
            Não foi possível carregar as comparações de {competitorName}. Tente de novo.
          </p>
          <button
            type="button"
            className="mt-3 rounded-2 bg-card px-3.5 py-2 text-sm font-semibold shadow-1"
            onClick={() => actions.refetch()}
          >
            Tentar de novo
          </button>
        </div>
      )}
      {state.data && <ComparisonsTable comparisons={readComparisons(state.data.comparisons)} />}
    </ModalDialog>
  )
}
