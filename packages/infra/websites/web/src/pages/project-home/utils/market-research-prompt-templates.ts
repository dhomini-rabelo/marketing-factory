import researchPromptTemplate from '@docs/pesquisa-mercado/prompt-pesquisa.md?raw'
import summaryPromptTemplate from '@docs/pesquisa-mercado/prompt-resumo.md?raw'

export type MarketResearchPromptTemplates = { research: string; summary: string }

export const MARKET_RESEARCH_PROMPT_TEMPLATES: MarketResearchPromptTemplates = {
  research: researchPromptTemplate,
  summary: summaryPromptTemplate,
}
