import type { MarketResearchPromptTemplates } from '@/pages/project-home/utils/market-research-prompt-templates'

const MARKER_PATTERN = /\{\{([A-Z_]+)\}\}/g

type BuildMarketResearchPromptsInput = {
  templates: MarketResearchPromptTemplates
  projectName: string
  projectId: string
  approvedCompetitorNames: string[]
  apiUrl: string
}

export type MarketResearchPrompts = { research: string; summary: string }

function toSingleLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function listCompetitors(names: string[]): string {
  if (names.length === 0) return 'Nenhum concorrente aprovado.'

  return names.map((name) => `- ${toSingleLine(name)}`).join('\n')
}

function fillTemplate(template: string, values: Record<string, string>): string {
  const templateMarkers = new Set([...template.matchAll(MARKER_PATTERN)].map((match) => match[1]))
  const missingMarkers = Object.keys(values).filter((marker) => !templateMarkers.has(marker))
  const unknownMarkers = [...templateMarkers].filter((marker) => !(marker in values))

  if (missingMarkers.length > 0) {
    throw new Error(`O prompt da pesquisa de mercado mudou: falta o marcador ${missingMarkers.join(', ')}.`)
  }

  if (unknownMarkers.length > 0) {
    throw new Error(`O prompt da pesquisa de mercado tem marcador sem valor: ${unknownMarkers.join(', ')}.`)
  }

  return template.replace(MARKER_PATTERN, (_match, marker: string) => values[marker])
}

export function buildMarketResearchPrompts(input: BuildMarketResearchPromptsInput): MarketResearchPrompts {
  const values = {
    PROJECT_NAME: toSingleLine(input.projectName),
    PROJECT_ID: input.projectId,
    COMPETITORS: listCompetitors(input.approvedCompetitorNames),
    API_URL: input.apiUrl.replace(/\/+$/, ''),
  }

  return {
    research: fillTemplate(input.templates.research, values),
    summary: fillTemplate(input.templates.summary, values),
  }
}
