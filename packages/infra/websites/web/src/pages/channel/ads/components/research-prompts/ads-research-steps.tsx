import { useParams } from 'react-router'
import type { ChannelAnalysis } from '@/api/models/channel-analysis'
import type { DocumentSummary } from '@/api/models/document'
import { API_URL } from '@/core/config'
import { ResearchStepGrid } from '@/layout/components/research/research-step-grid'
import { AnalysisStep } from '@/pages/channel/ads/components/research-prompts/analysis-step'
import { CollectionStep } from '@/pages/channel/ads/components/research-prompts/collection-step'
import { ADS_RESEARCH_PROMPT_TEMPLATES } from '@/pages/channel/ads/utils/ads-research-prompt-templates'
import { buildAdsResearchPrompts } from '@/pages/channel/ads/utils/build-ads-research-prompts'
import { buildAdsResearchStatus } from '@/pages/channel/ads/utils/build-ads-research-status'

type AdsResearchStepsProps = {
  projectName: string
  approvedCompetitorNames: string[]
  documents: DocumentSummary[]
  analysis: ChannelAnalysis | null
}

export function AdsResearchSteps({ projectName, approvedCompetitorNames, documents, analysis }: AdsResearchStepsProps) {
  const { projectId = '' } = useParams()
  const status = buildAdsResearchStatus({ documents, analysis })
  const prompts = buildAdsResearchPrompts({
    templates: ADS_RESEARCH_PROMPT_TEMPLATES,
    projectName,
    projectId,
    approvedCompetitorNames,
    apiUrl: API_URL,
  })

  return (
    <ResearchStepGrid>
      <CollectionStep status={status} promptText={prompts.collection} />
      <AnalysisStep status={status} hasAnalysis={analysis !== null} promptText={prompts.analysis} />
    </ResearchStepGrid>
  )
}
