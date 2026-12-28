import {
  ResearchMaterialItem,
  ResearchMaterialKind,
} from '@domain/competitor-analysis/enterprise/entities/research-material'

export function makeResearchMaterialItem(
  overrides: Partial<ResearchMaterialItem> = {},
): ResearchMaterialItem {
  return {
    kind: ResearchMaterialKind.TRANSCRIPT,
    itemKey: 'pao-lento',
    title: 'Pão de fermentação lenta',
    link: 'https://www.youtube.com/watch?v=pao-lento',
    collectedAt: '2026-12-20',
    data: { language: 'pt', origin: 'automatic', segments: [{ startSeconds: 0, text: 'Bom dia' }] },
    ...overrides,
  }
}
