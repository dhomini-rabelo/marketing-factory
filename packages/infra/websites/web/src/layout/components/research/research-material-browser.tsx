import { useState } from 'react'
import type { ResearchMaterialCount, ResearchMaterialKind, ResearchName } from '@/api/models/research-material'
import { ResearchMaterialList } from '@/layout/components/research/research-material-list'
import { MATERIAL_KIND_LABELS, sortMaterialCounts } from '@/layout/utils/research/research-material'
import { cn } from '@/layout/utils/styles'

type ResearchMaterialBrowserProps = {
  projectId: string
  research: ResearchName
  counts: ResearchMaterialCount[]
}

export function ResearchMaterialBrowser({ projectId, research, counts }: ResearchMaterialBrowserProps) {
  const [chosenKind, setChosenKind] = useState<ResearchMaterialKind>()
  const sortedCounts = sortMaterialCounts(counts)
  const selectedKind = sortedCounts.find(({ kind }) => kind === chosenKind)?.kind ?? sortedCounts[0]!.kind

  return (
    <>
      <div role="group" aria-label="Tipos de material" className="flex flex-wrap gap-1.5">
        {sortedCounts.map(({ kind, count }) => (
          <button
            key={kind}
            type="button"
            aria-pressed={kind === selectedKind}
            className={cn(
              'rounded-2 border border-line px-2.5 py-1 text-[12.5px] font-semibold',
              kind === selectedKind && 'border-brand text-brand',
            )}
            onClick={() => setChosenKind(kind)}
          >
            {MATERIAL_KIND_LABELS[kind]} · {count}
          </button>
        ))}
      </div>
      <ResearchMaterialList key={selectedKind} projectId={projectId} research={research} kind={selectedKind} />
    </>
  )
}
