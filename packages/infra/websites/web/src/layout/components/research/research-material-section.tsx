import { useState } from 'react'
import type { ResearchName } from '@/api/models/research-material'
import { ResearchMaterialBrowser } from '@/layout/components/research/research-material-browser'
import { ResearchMaterialWarning } from '@/layout/components/research/research-material-warning'
import { useResearchMaterialCountsData } from '@/layout/hooks/api/use-research-material-counts-data'

type ResearchMaterialSectionProps = {
  projectId: string
  research: ResearchName
}

export function ResearchMaterialSection({ projectId, research }: ResearchMaterialSectionProps) {
  const { state, actions } = useResearchMaterialCountsData(projectId, research)
  const [isOpen, setIsOpen] = useState(false)

  if (state.hasFailed) {
    return (
      <ResearchMaterialWarning
        message="Não foi possível conferir o material coletado."
        isRetrying={state.isFetching}
        onRetry={() => actions.refetch()}
      />
    )
  }
  if (!state.counts?.length) return null

  return (
    <section
      aria-label="Material coletado"
      className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3 rounded-3 bg-card p-4 shadow-1 [overflow-wrap:anywhere]"
    >
      <h2 className="text-[15px] font-bold">
        <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen((current) => !current)}>
          Material coletado
          <span aria-hidden="true" className="ml-1.5 text-brand">
            {isOpen ? '▾' : '▸'}
          </span>
        </button>
      </h2>
      {isOpen && <ResearchMaterialBrowser projectId={projectId} research={research} counts={state.counts} />}
    </section>
  )
}
