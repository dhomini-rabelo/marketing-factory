import analysisPromptTemplate from '@docs/pesquisa-tiktok/prompt-analise.md?raw'
import pagesAnalysisPromptTemplate from '@docs/pesquisa-tiktok/prompt-analise-paginas.md?raw'
import { fillPromptTemplate } from '@/layout/utils/research/fill-prompt-template'

type BuildAnalysisPromptInput = {
  projectId: string
  apiUrl: string
  scriptVersion?: 2
}

export function buildAnalysisPrompt({ projectId, apiUrl, scriptVersion }: BuildAnalysisPromptInput): string {
  return fillPromptTemplate({
    promptName: 'análise do TikTok',
    template: scriptVersion === 2 ? pagesAnalysisPromptTemplate : analysisPromptTemplate,
    values: { PROJECT_ID: projectId, API_URL: apiUrl.replace(/\/+$/, '') },
  })
}
