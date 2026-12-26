import type { ResearchGroup } from '@/pages/reddit/utils/research-blocks'

export const TALLY_COLUMNS = ['Item', 'Contagem', 'Frase literal', 'Tradução', 'Fonte']
export const FIELD_LABELS = {
  size: 'Tamanho',
  evidence: 'Evidência',
  reasoning: 'Por quê (inferência)',
  exception: 'Exceção',
  meaning: 'O que significa no mercado',
  confidence: 'Confiança',
}
export const SIDE_LABELS = { brasil: 'Brasil', exterior: 'Exterior', unico: null }

const EMPTY_CELLS = ['', '—', '-', '–']
const FINDINGS_GROUP_TITLE = 'o que se vê'
const OPEN_QUESTIONS_GROUP_TITLE = 'o que não dá para saber'
const GAP_ROW_ITEM = 'lacuna'

export function isEmptyCell(cell: string): boolean {
  return EMPTY_CELLS.includes(cell)
}

export function isGapRow(cells: string[]): boolean {
  return cells[0].toLowerCase() === GAP_ROW_ITEM
}

export function isFindingsGroup(group: ResearchGroup): boolean {
  return group.title?.toLowerCase() === FINDINGS_GROUP_TITLE
}

export function isOpenQuestionsGroup(group: ResearchGroup): boolean {
  return group.title?.toLowerCase() === OPEN_QUESTIONS_GROUP_TITLE
}
