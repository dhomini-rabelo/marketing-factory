import type { ResearchMaterialKind, ResearchName } from '@/api/models/research-material'
import { ResearchMaterialItem } from '@/layout/components/research/research-material-item'
import { ResearchMaterialWarning } from '@/layout/components/research/research-material-warning'
import { useResearchMaterialsData } from '@/layout/hooks/api/use-research-materials-data'

type ResearchMaterialListProps = {
  projectId: string
  research: ResearchName
  kind: ResearchMaterialKind
}

export function ResearchMaterialList({ projectId, research, kind }: ResearchMaterialListProps) {
  const { state, actions } = useResearchMaterialsData(projectId, research, kind)

  if (state.hasFailed) {
    return (
      <ResearchMaterialWarning
        message="Não foi possível carregar a lista."
        isRetrying={state.isFetching}
        onRetry={() => actions.refetch()}
      />
    )
  }
  if (!state.items) return <p role="status" className="text-[13px] text-ink-3">Carregando…</p>

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <ul className="grid grid-cols-[minmax(0,1fr)]">
        {state.items.map((item) => (
          <ResearchMaterialItem key={item.id} item={item} />
        ))}
      </ul>
      {state.hasNextPageFailed && (
        <p role="alert" className="text-[13.5px] text-attention">
          Não foi possível carregar mais itens.
        </p>
      )}
      {state.hasNextPage && (
        <button
          type="button"
          disabled={state.isFetchingNextPage}
          className="justify-self-start text-[12.5px] font-semibold text-brand"
          onClick={() => actions.fetchNextPage()}
        >
          {state.isFetchingNextPage ? 'Carregando…' : 'ver mais'}
        </button>
      )}
    </div>
  )
}
