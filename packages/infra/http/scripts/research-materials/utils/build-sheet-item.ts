import type { ResearchMaterialItem, ResearchMaterialKind } from '@domain/competitor-analysis'
import type { SheetValue } from './sheet'

export type SheetColumns = {
  keyColumn: string
  titleColumn?: string
  linkColumn?: string
}

type Options = SheetColumns & {
  kind: ResearchMaterialKind
  itemKey: string
  cells: [string, SheetValue][]
}

export function buildSheetItem({
  kind,
  itemKey,
  cells,
  keyColumn,
  titleColumn,
  linkColumn,
}: Options): ResearchMaterialItem {
  const title = cells.find(([column]) => column === titleColumn)?.[1]
  const link = cells.find(([column]) => column === linkColumn)?.[1]
  const details = cells.filter(
    ([column, value]) =>
      column !== keyColumn &&
      !(column === titleColumn && value === title) &&
      !(column === linkColumn && value === link),
  )

  return {
    kind,
    itemKey,
    title: title === undefined ? null : String(title),
    link: link === undefined ? null : String(link),
    collectedAt: null,
    data: { details: details.map(([label, value]) => ({ label, value })) },
  }
}
