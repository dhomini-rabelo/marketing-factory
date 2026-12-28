import { useYoutubeResearchData } from '@/layout/hooks/api/use-youtube-research-data'
import { AdvancedResearchEmpty } from '@/pages/youtube/components/advanced-research/advanced-research-empty'
import { AdvancedResearchError } from '@/pages/youtube/components/advanced-research/advanced-research-error'
import { AdvancedResearchLoading } from '@/pages/youtube/components/advanced-research/advanced-research-loading'
import { ResearchChapters } from '@/pages/youtube/components/advanced-research/research-chapters'
import { YoutubeResearchPromptPanel } from '@/pages/youtube/components/advanced-research/research-prompts/youtube-research-prompt-panel'

type AdvancedResearchProps = {
  projectId: string
}

export function AdvancedResearch({ projectId }: AdvancedResearchProps) {
  const { state, actions } = useYoutubeResearchData(projectId)

  if (state.isLoading) return <AdvancedResearchLoading />

  const isNotCollected = state.data === null && !state.isError
  const research = state.data?.chapters ? state.data : null

  if (!research && !isNotCollected) {
    if (state.isError) {
      return <AdvancedResearchError onRetry={() => actions.refetch()} isRetrying={state.isFetching} />
    }
    if (!state.data) return <AdvancedResearchLoading />
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-5 break-words">
      <YoutubeResearchPromptPanel research={research} />
      {research ? <ResearchChapters research={research} /> : <AdvancedResearchEmpty />}
    </div>
  )
}
