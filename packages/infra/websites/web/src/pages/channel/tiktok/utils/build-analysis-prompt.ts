import analysisPromptTemplate from '@docs/pesquisa-tiktok/prompt-analise.md?raw'
import { fillPromptTemplate } from '@/layout/utils/research/fill-prompt-template'

type BuildAnalysisPromptInput = {
  projectId: string
  apiUrl: string
}

export function buildAnalysisPrompt({ projectId, apiUrl }: BuildAnalysisPromptInput): string {
  return fillPromptTemplate({
    promptName: 'análise do TikTok',
    template: analysisPromptTemplate,
    values: { PROJECT_ID: projectId, API_URL: apiUrl.replace(/\/+$/, '') },
  })
}
