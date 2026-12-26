export type TallySide = 'brasil' | 'exterior' | 'unico'

export type AnalysisField = {
  label: string
  text: string
  items: string[]
}

export type ResearchBlock =
  | { kind: 'paragraph'; text: string }
  | { kind: 'quote'; text: string }
  | { kind: 'warning'; text: string }
  | { kind: 'list'; ordered: boolean; items: string[] }
  | { kind: 'table'; head: string[]; rows: string[][]; visibleColumns: number | null }
  | { kind: 'tally'; side: TallySide; rows: string[][] }
  | { kind: 'analysis'; title: string; fields: AnalysisField[] }

export type ResearchGroup = {
  title: string | null
  blocks: ResearchBlock[]
}

export type ResearchPart = {
  title: string
  lead: string
  groups: ResearchGroup[]
}
