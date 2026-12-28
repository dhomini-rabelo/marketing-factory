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
  const research = isNotResearched ? null : (state.data ?? null)

  if (!research && !isNotResearched) {
    return state.isError ? <AdvancedResearchError onRetry={() => actions.refetch()} /> : <AdvancedResearchLoading />
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-5 break-words">
      <MarketResearchPromptPanel chapters={research?.chapters ?? null} />
      {research ? <MarketResearchChapters research={research} /> : <AdvancedResearchEmpty />}
    </div>
  )
}
