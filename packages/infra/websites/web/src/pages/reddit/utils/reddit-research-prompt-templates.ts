import analysisPromptTemplate from '@docs/pesquisa-reddit/prompt-analise.md?raw'
import collectionPromptTemplate from '@docs/pesquisa-reddit/prompt-coleta.md?raw'

export type RedditResearchPromptTemplates = { collection: string; analysis: string }

export const REDDIT_RESEARCH_PROMPT_TEMPLATES: RedditResearchPromptTemplates = {
  collection: collectionPromptTemplate,
  analysis: analysisPromptTemplate,
}
