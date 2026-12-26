import analysisPromptTemplate from '@docs/pesquisa-youtube/prompt-analise.md?raw'
import collectionPromptTemplate from '@docs/pesquisa-youtube/prompt-coleta.md?raw'

export type YoutubeResearchPromptTemplates = { collection: string; analysis: string }

export const YOUTUBE_RESEARCH_PROMPT_TEMPLATES: YoutubeResearchPromptTemplates = {
  collection: collectionPromptTemplate,
  analysis: analysisPromptTemplate,
}
