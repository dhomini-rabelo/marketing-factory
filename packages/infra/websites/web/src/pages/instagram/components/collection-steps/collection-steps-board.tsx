import { useState } from 'react'
import { API_URL } from '@/core/config'
import type { InstagramPromptCollection } from '@/layout/utils/prompts/instagram-prompt-text'
import { StepCard } from '@/pages/instagram/components/collection-steps/step-card'
import {
  COLLECTION_LIMITS,
  COLLECTION_STEPS,
  StepDestination,
} from '@/pages/instagram/utils/collection-steps'
import { useCollectionExternalPages } from '@/pages/instagram/hooks/use-collection-external-pages'
import { listStepSituations, summarizeStepProgress } from '@/pages/instagram/utils/step-progress'

type CollectionStepsBoardProps = {
  projectId: string
  collection: InstagramPromptCollection | null
}

export function CollectionStepsBoard({ projectId, collection }: CollectionStepsBoardProps) {
  const [hasAccepted, setHasAccepted] = useState(false)
  const progress = collection?.progress ?? null
  const externalPages = useCollectionExternalPages().state
  const savedExternalPages = {
    count: externalPages.data?.pages.length,
    isError: externalPages.isError,
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-3">
      <div className="rounded-2 border-l-4 border-attention bg-card px-3.5 py-2.5 text-[13px] shadow-1">
        <p>
          <b>Antes de copiar:</b> a Meta proíbe coleta automática sem permissão escrita. Na etapa do
          Grok (1), a conta usada pode ser restringida ou perdida; é melhor não usar a conta
          principal da empresa.
        </p>
        <label className="mt-2 flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            checked={hasAccepted}
            onChange={() => setHasAccepted(!hasAccepted)}
          />
          Li o aviso (libera o prompt do Grok)
        </label>
      </div>
      <div
        role="group"
        aria-label="Etapas da coleta"
        className="grid grid-cols-2 gap-3 max-xl:gap-2"
      >
        {COLLECTION_STEPS.map((step) => (
          <StepCard
            key={step.number}
            step={step}
            prompt={step.buildPrompt({ apiUrl: API_URL, projectId, collection })}
            isLocked={step.destination === StepDestination.GROK && !hasAccepted}
            situations={listStepSituations({ progress, stepNumber: step.number })}
            summary={summarizeStepProgress({
              progress,
              stepNumber: step.number,
              destination: step.destination,
              savedExternalPages,
            })}
          />
        ))}
      </div>
      <p className="text-[12.5px] text-ink-2">{COLLECTION_LIMITS}</p>
    </div>
  )
}
