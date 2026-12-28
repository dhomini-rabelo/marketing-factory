import { useParams } from 'react-router'
import type { CompetitorsList } from '@/api/models/competitor'
import type { MarketResearch } from '@/api/models/market-research'
import { API_URL } from '@/core/config'
import { ResearchStepGrid } from '@/layout/components/research/research-step-grid'
import { listApprovedCompetitorNames } from '@/layout/utils/research/list-approved-competitor-names'
import { GrokResearchStep } from '@/pages/project-home/components/advanced-research/research-prompts/grok-research-step'
import { SummaryStep } from '@/pages/project-home/components/advanced-research/research-prompts/summary-step'
import { buildMarketResearchPrompts } from '@/pages/project-home/utils/build-market-research-prompts'
import { buildMarketResearchStatus } from '@/pages/project-home/utils/build-market-research-status'
import { findUnprofiledCompetitors } from '@/pages/project-home/utils/find-unprofiled-competitors'
import { MARKET_RESEARCH_PROMPT_TEMPLATES } from '@/pages/project-home/utils/market-research-prompt-templates'

type MarketResearchStepsProps = {
  projectName: string
  list: CompetitorsList
  chapters: MarketResearch['chapters'] | null
}

export function MarketResearchSteps({ projectName, list, chapters }: MarketResearchStepsProps) {
  const { projectId = '' } = useParams()
  const unprofiledNames = findUnprofiledCompetitors(list, chapters?.competitors?.data.profiles)
  const status = buildMarketResearchStatus({ chapters, unprofiledNames })
  const prompts = buildMarketResearchPrompts({
    templates: MARKET_RESEARCH_PROMPT_TEMPLATES,
    projectName,
    projectId,
    approvedCompetitorNames: listApprovedCompetitorNames(list),
    apiUrl: API_URL,
  })

  return (
    <ResearchStepGrid>
      <GrokResearchStep status={status} promptText={prompts.research} />
      <SummaryStep status={status} promptText={prompts.summary} />
    </ResearchStepGrid>
  )
}
