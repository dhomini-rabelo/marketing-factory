import { ApiError } from '@/api/client'
import { useYoutubeResearchData } from '@/layout/hooks/api/use-youtube-research-data'
import { AdvancedResearchEmpty } from '@/pages/youtube/components/advanced-research/advanced-research-empty'
import { AdvancedResearchError } from '@/pages/youtube/components/advanced-research/advanced-research-error'
import { AdvancedResearchLoading } from '@/pages/youtube/components/advanced-research/advanced-research-loading'
import { ResearchChapters } from '@/pages/youtube/components/advanced-research/research-chapters'

const RESEARCH_NOT_FOUND_CODE = 'YOUTUBE_RESEARCH_NOT_FOUND'

type AdvancedResearchProps = {
  projectId: string
}

export function AdvancedResearch({ projectId }: AdvancedResearchProps) {
  const { state, actions } = useYoutubeResearchData(projectId)

  if (state.isLoading) return <AdvancedResearchLoading />

  const isNotCollected = state.error instanceof ApiError && state.error.code === RESEARCH_NOT_FOUND_CODE
  if (isNotCollected) return <AdvancedResearchEmpty />
  if (state.data?.chapters) return <ResearchChapters research={state.data} />
  if (state.isError) return <AdvancedResearchError onRetry={() => actions.refetch()} />
  if (!state.data) return <AdvancedResearchLoading />

  return <AdvancedResearchEmpty />
}
