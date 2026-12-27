import { fillPromptTemplate } from '@/layout/utils/research/fill-prompt-template'
import type { YoutubeResearchPromptTemplates } from '@/pages/youtube/utils/youtube-research-prompt-templates'

type BuildYoutubeResearchPromptsInput = {
  templates: YoutubeResearchPromptTemplates
  projectName: string
  projectId: string
  approvedCompetitorNames: string[]
  apiUrl: string
}

export type YoutubeResearchPrompts = { collection: string; analysis: string }

function toSingleLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function listCompetitors(names: string[]): string {
  if (names.length === 0) return 'Nenhum concorrente aprovado.'

  return names.map((name) => `- ${toSingleLine(name)}`).join('\n')
}

export function buildYoutubeResearchPrompts(input: BuildYoutubeResearchPromptsInput): YoutubeResearchPrompts {
  const values = {
    PROJECT_NAME: toSingleLine(input.projectName),
    PROJECT_ID: input.projectId,
    COMPETITORS: listCompetitors(input.approvedCompetitorNames),
    API_URL: input.apiUrl.replace(/\/+$/, ''),
  }

  return {
    collection: fillPromptTemplate({
      promptName: 'coleta do YouTube',
      template: input.templates.collection,
      values,
    }),
    analysis: fillPromptTemplate({
      promptName: 'análise do YouTube',
      template: input.templates.analysis,
      values,
    }),
  }
}
