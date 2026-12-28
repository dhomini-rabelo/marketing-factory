import { useParams } from 'react-router'
import type { DocumentSummary } from '@/api/models/document'
import { API_URL } from '@/core/config'
import { ResearchStepGrid } from '@/layout/components/research/research-step-grid'
import { AnalysisStep } from '@/pages/reddit/components/advanced-research/research-prompts/analysis-step'
import { CollectionStep } from '@/pages/reddit/components/advanced-research/research-prompts/collection-step'
import { buildRedditResearchPrompts } from '@/pages/reddit/utils/build-reddit-research-prompts'
import { buildRedditResearchStatus } from '@/pages/reddit/utils/build-reddit-research-status'
import { REDDIT_RESEARCH_PROMPT_TEMPLATES } from '@/pages/reddit/utils/reddit-research-prompt-templates'

type RedditResearchStepsProps = {
  projectName: string
  approvedCompetitorNames: string[]
  documents: DocumentSummary[]
}

export function RedditResearchSteps({ projectName, approvedCompetitorNames, documents }: RedditResearchStepsProps) {
  const { projectId = '' } = useParams()
  const status = buildRedditResearchStatus(documents)
  const prompts = buildRedditResearchPrompts({
    templates: REDDIT_RESEARCH_PROMPT_TEMPLATES,
    projectName,
    projectId,
    approvedCompetitorNames,
    apiUrl: API_URL,
  })

  return (
    <ResearchStepGrid>
      <CollectionStep status={status} promptText={prompts.collection} />
      <AnalysisStep status={status} promptText={prompts.analysis} />
    </ResearchStepGrid>
  )
}
