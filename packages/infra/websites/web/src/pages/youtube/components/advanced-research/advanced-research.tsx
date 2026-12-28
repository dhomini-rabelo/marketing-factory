import { ApiError } from '@/api/client'
import { useYoutubeResearchData } from '@/layout/hooks/api/use-youtube-research-data'
import { AdvancedResearchEmpty } from '@/pages/youtube/components/advanced-research/advanced-research-empty'
import { AdvancedResearchError } from '@/pages/youtube/components/advanced-research/advanced-research-error'
import { AdvancedResearchLoading } from '@/pages/youtube/components/advanced-research/advanced-research-loading'
import { ResearchChapters } from '@/pages/youtube/components/advanced-research/research-chapters'
import { YoutubeResearchPromptPanel } from '@/pages/youtube/components/advanced-research/research-prompts/youtube-research-prompt-panel'

const RESEARCH_NOT_FOUND_CODE = 'YOUTUBE_RESEARCH_NOT_FOUND'

type AdvancedResearchProps = {
  projectId: string
}

export function AdvancedResearch({ projectId }: AdvancedResearchProps) {
  const { state, actions } = useYoutubeResearchData(projectId)

  if (state.isLoading) return <AdvancedResearchLoading />

  const isNotCollected = state.error instanceof ApiError && state.error.code === RESEARCH_NOT_FOUND_CODE
  const research = !isNotCollected && state.data?.chapters ? state.data : null

  if (!research && !isNotCollected) {
    if (state.isError) return <AdvancedResearchError onRetry={() => actions.refetch()} />
    if (!state.data) return <AdvancedResearchLoading />
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-5 break-words">
      <YoutubeResearchPromptPanel research={research} />
      {research ? <ResearchChapters research={research} /> : <AdvancedResearchEmpty />}
    </div>
  )
}
