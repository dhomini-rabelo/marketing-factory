import { fillPromptTemplate } from '@/layout/utils/research/fill-prompt-template'
import type { AdsResearchPromptTemplates } from '@/pages/channel/ads/utils/ads-research-prompt-templates'

type BuildAdsResearchPromptsInput = {
  templates: AdsResearchPromptTemplates
  projectName: string
  projectId: string
  approvedCompetitorNames: string[]
  apiUrl: string
}

export type AdsResearchPrompts = { collection: string; analysis: string }

function toSingleLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function listCompetitors(names: string[]): string {
  if (names.length === 0) return 'Nenhum concorrente aprovado.'

  return names.map((name) => `- ${toSingleLine(name)}`).join('\n')
}

export function buildAdsResearchPrompts(input: BuildAdsResearchPromptsInput): AdsResearchPrompts {
  const values = {
    PROJECT_NAME: toSingleLine(input.projectName),
    PROJECT_ID: input.projectId,
    COMPETITORS: listCompetitors(input.approvedCompetitorNames),
    API_URL: input.apiUrl.replace(/\/+$/, ''),
  }

  return {
    collection: fillPromptTemplate({
      promptName: 'coleta de Anúncios',
      template: input.templates.collection,
      values,
    }),
    analysis: fillPromptTemplate({
      promptName: 'análise de Anúncios',
      template: input.templates.analysis,
      values,
    }),
  }
}
