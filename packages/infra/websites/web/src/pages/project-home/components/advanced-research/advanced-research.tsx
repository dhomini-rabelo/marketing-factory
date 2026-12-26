import { useParams } from 'react-router'
import { ApiError } from '@/api/client'
import { useMarketResearchData } from '@/layout/hooks/api/use-market-research-data'
import { AdvancedResearchEmpty } from '@/pages/project-home/components/advanced-research/advanced-research-empty'
import { AdvancedResearchError } from '@/pages/project-home/components/advanced-research/advanced-research-error'
import { AdvancedResearchLoading } from '@/pages/project-home/components/advanced-research/advanced-research-loading'
import { MarketResearchChapters } from '@/pages/project-home/components/advanced-research/market-research-chapters'
import { MarketResearchPromptPanel } from '@/pages/project-home/components/advanced-research/research-prompts/market-research-prompt-panel'

const RESEARCH_NOT_FOUND_CODE = 'MARKET_RESEARCH_NOT_FOUND'

export function AdvancedResearch() {
  const { projectId = '' } = useParams()
  const { state, actions } = useMarketResearchData(projectId)

  if (state.isLoading) return <AdvancedResearchLoading />

  const isNotResearched = state.error instanceof ApiError && state.error.code === RESEARCH_NOT_FOUND_CODE
  if (isNotResearched) {
    return (
      <div className="grid gap-3">
        <AdvancedResearchEmpty />
        <MarketResearchPromptPanel chapters={null} />
      </div>
    )
  }
  if (state.data) return <MarketResearchChapters research={state.data} />
  if (state.isError) return <AdvancedResearchError onRetry={() => actions.refetch()} />

  return <AdvancedResearchLoading />
}
