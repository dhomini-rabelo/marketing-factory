import { useParams } from 'react-router'
import type { YoutubeCollection } from '@/api/models/youtube-collection'
import type { YoutubeResearch } from '@/api/models/youtube-research'
import { API_URL } from '@/core/config'
import { ResearchStepGrid } from '@/layout/components/research/research-step-grid'
import { AnalysisStep } from '@/pages/youtube/components/advanced-research/research-prompts/analysis-step'
import { CollectionStep } from '@/pages/youtube/components/advanced-research/research-prompts/collection-step'
import { buildYoutubeResearchPrompts } from '@/pages/youtube/utils/build-youtube-research-prompts'
import { buildYoutubeResearchStatus } from '@/pages/youtube/utils/build-youtube-research-status'
import { YOUTUBE_RESEARCH_PROMPT_TEMPLATES } from '@/pages/youtube/utils/youtube-research-prompt-templates'

type YoutubeResearchStepsProps = {
  projectName: string
  approvedCompetitorNames: string[]
  collection: YoutubeCollection | null
  research: YoutubeResearch | null
}

export function YoutubeResearchSteps(props: YoutubeResearchStepsProps) {
  const { projectName, approvedCompetitorNames, collection, research } = props
  const { projectId = '' } = useParams()
  const status = buildYoutubeResearchStatus({ collection, research, approvedCompetitorNames })
  const prompts = buildYoutubeResearchPrompts({
    templates: YOUTUBE_RESEARCH_PROMPT_TEMPLATES,
    projectName,
    projectId,
    approvedCompetitorNames,
    apiUrl: API_URL,
  })

  return (
    <ResearchStepGrid>
      <CollectionStep status={status} collection={collection} promptText={prompts.collection} />
      <AnalysisStep status={status} hasCollection={collection !== null} promptText={prompts.analysis} />
    </ResearchStepGrid>
  )
}
