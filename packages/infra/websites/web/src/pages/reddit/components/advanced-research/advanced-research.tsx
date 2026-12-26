import { AdvancedResearchEmpty } from '@/pages/reddit/components/advanced-research/advanced-research-empty'
import { AdvancedResearchError } from '@/pages/reddit/components/advanced-research/advanced-research-error'
import { AdvancedResearchLoading } from '@/pages/reddit/components/advanced-research/advanced-research-loading'
import { ResearchDocument } from '@/pages/reddit/components/advanced-research/research-document'
import { useRedditResearchData } from '@/pages/reddit/hooks/use-reddit-research-data'

type AdvancedResearchProps = {
  projectId: string
}

export function AdvancedResearch({ projectId }: AdvancedResearchProps) {
  const research = useRedditResearchData(projectId)
  const { index, page, isLoading, isError } = research.state

  if (isLoading) return <AdvancedResearchLoading />
  if (isError) return <AdvancedResearchError onRetry={research.actions.refetch} />
  if (!index || !page) return <AdvancedResearchEmpty projectId={projectId} />

  return <ResearchDocument projectId={projectId} index={index} page={page} />
}
