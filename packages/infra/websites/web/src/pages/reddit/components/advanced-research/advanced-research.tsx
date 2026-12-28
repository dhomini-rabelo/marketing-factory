import { AdvancedResearchEmpty } from '@/pages/reddit/components/advanced-research/advanced-research-empty'
import { AdvancedResearchError } from '@/pages/reddit/components/advanced-research/advanced-research-error'
import { AdvancedResearchLoading } from '@/pages/reddit/components/advanced-research/advanced-research-loading'
import { ResearchDocument } from '@/pages/reddit/components/advanced-research/research-document'
import { RedditResearchPromptPanel } from '@/pages/reddit/components/advanced-research/research-prompts/reddit-research-prompt-panel'
import { useRedditResearchData } from '@/pages/reddit/hooks/use-reddit-research-data'

type AdvancedResearchProps = {
  projectId: string
}

export function AdvancedResearch({ projectId }: AdvancedResearchProps) {
  const research = useRedditResearchData(projectId)
  const { documents, index, page, isLoading, isError } = research.state

  if (isLoading) return <AdvancedResearchLoading />
  if (isError) return <AdvancedResearchError onRetry={research.actions.refetch} />

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-5 break-words">
      {documents && <RedditResearchPromptPanel documents={documents} />}
      {index && page ? (
        <ResearchDocument projectId={projectId} index={index} page={page} />
      ) : (
        <AdvancedResearchEmpty projectId={projectId} />
      )}
    </div>
  )
}
