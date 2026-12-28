import analysisPromptTemplate from '@docs/pesquisa-anuncios/prompt-analise.md?raw'
import collectionPromptTemplate from '@docs/pesquisa-anuncios/prompt-coleta.md?raw'

export type AdsResearchPromptTemplates = { collection: string; analysis: string }

export const ADS_RESEARCH_PROMPT_TEMPLATES: AdsResearchPromptTemplates = {
  collection: collectionPromptTemplate,
  analysis: analysisPromptTemplate,
}
