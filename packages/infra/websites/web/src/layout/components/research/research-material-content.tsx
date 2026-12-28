import type { ResearchMaterialListItem } from '@/api/models/research-material'
import { ResearchMaterialComments } from '@/layout/components/research/research-material-comments'
import { ResearchMaterialDetails } from '@/layout/components/research/research-material-details'
import { ResearchMaterialTranscript } from '@/layout/components/research/research-material-transcript'
import { ResearchMaterialWarning } from '@/layout/components/research/research-material-warning'
import { useResearchMaterialData } from '@/layout/hooks/api/use-research-material-data'

export function ResearchMaterialContent({ item }: { item: ResearchMaterialListItem }) {
  const { state, actions } = useResearchMaterialData(item)

  if (state.hasFailed) {
    return (
      <ResearchMaterialWarning
        message="Não foi possível carregar este item."
        isRetrying={state.isFetching}
        onRetry={() => actions.refetch()}
      />
    )
  }
  if (!state.material) return <p role="status" className="text-[13px] text-ink-3">Carregando…</p>

  const { data } = state.material
  if ('segments' in data) return <ResearchMaterialTranscript transcript={data} />
  if ('comments' in data) return <ResearchMaterialComments comments={data.comments} />
  return <ResearchMaterialDetails details={data.details} />
}
