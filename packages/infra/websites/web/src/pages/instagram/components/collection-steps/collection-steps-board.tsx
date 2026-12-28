import { API_URL } from '@/core/config'
import { ResearchPromptPanel } from '@/layout/components/research/research-prompt-panel'
import { ResearchStepGrid } from '@/layout/components/research/research-step-grid'
import type { InstagramPromptCollection } from '@/layout/utils/prompts/instagram-prompt-text'
import { StepCard } from '@/pages/instagram/components/collection-steps/step-card'
import { useCollectionExternalPages } from '@/pages/instagram/hooks/use-collection-external-pages'
import { COLLECTION_STEPS } from '@/pages/instagram/utils/collection-steps'
import { summarizeStepProgress } from '@/pages/instagram/utils/step-progress'

type CollectionStepsBoardProps = {
  projectId: string
  collection: InstagramPromptCollection | null
}

export function CollectionStepsBoard({ projectId, collection }: CollectionStepsBoardProps) {
  const progress = collection?.progress ?? null
  const externalPages = useCollectionExternalPages().state
  const savedExternalPages = {
    count: externalPages.data?.pages.length,
    isError: externalPages.isError,
  }

  return (
    <ResearchPromptPanel>
      <ResearchStepGrid>
        {COLLECTION_STEPS.map((step) => (
          <StepCard
            key={step.number}
            step={step}
            prompt={step.buildPrompt({ apiUrl: API_URL, projectId, collection })}
            progress={progress}
            summary={summarizeStepProgress({
              progress,
              stepNumber: step.number,
              destination: step.destination,
              savedExternalPages,
            })}
          />
        ))}
      </ResearchStepGrid>
    </ResearchPromptPanel>
  )
}
