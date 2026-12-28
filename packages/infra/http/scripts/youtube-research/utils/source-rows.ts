import type { ResearchSource } from '../research-source'
import { groupBy } from '../values'

export type SourceRow = Record<string, string | number | null>

function byContent(left: SourceRow, right: SourceRow) {
  return JSON.stringify(left).localeCompare(JSON.stringify(right))
}

export function readTableRows(source: ResearchSource, table: string): SourceRow[] {
  return source.hasTable(table) ? source.rows<SourceRow>(`SELECT * FROM ${table}`).sort(byContent) : []
}

export function groupByColumn(rows: SourceRow[], column: string) {
  const filled = rows.filter((row) => row[column] !== null && row[column] !== undefined)

  return groupBy(filled, (row) => String(row[column]))
}

export function byResultOrder(left: SourceRow, right: SourceRow) {
  return Number(left.busca_id) - Number(right.busca_id) || Number(left.posicao) - Number(right.posicao)
}

export function firstText(rows: SourceRow[], column: string): string | null {
  const value = rows.map((row) => row[column]).find((candidate) => candidate)

  return value ? String(value) : null
}
