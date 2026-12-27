import { useParams } from 'react-router'
import { useInstagramCollectionsData } from '@/layout/hooks/api/use-instagram-collections-data'
import { ResearchContent } from '@/pages/instagram/components/research/research-content'
import { ResearchEmpty } from '@/pages/instagram/components/research/research-empty'
import { ResearchError } from '@/pages/instagram/components/research/research-error'
import { ResearchLoading } from '@/pages/instagram/components/research/research-loading'

export function Research() {
  const { projectId = '' } = useParams()
  const { state, actions } = useInstagramCollectionsData(projectId)

  if (state.isLoading) return <ResearchLoading />
  if (state.isError && !state.data) return <ResearchError onRetry={() => actions.refetch()} />
  if ((state.data ?? []).length === 0) return <ResearchEmpty />

  return <ResearchContent />
}
