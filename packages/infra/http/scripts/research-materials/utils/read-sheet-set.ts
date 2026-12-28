import type { ResearchMaterialKind } from '@domain/competitor-analysis'
import { buildSheetItem, type SheetColumns } from './build-sheet-item'
import { ImportRefusal } from './import-refusal'
import { readSheet } from './read-sheet'
import type { Sheet, SheetValue } from './sheet'

export type SheetSet = SheetColumns & {
  kind: ResearchMaterialKind
  keyPrefix: string
  files: string[]
}

function requireColumn(sheets: Sheet[], column: string | undefined, refusal: string) {
  if (column !== undefined && !sheets.some(({ columns }) => columns.includes(column))) {
    throw new ImportRefusal(refusal)
  }
}

function mergeByKey(sheets: Sheet[], keyColumn: string, position: string) {
  const merged = new Map<string, Map<string, [string, SheetValue]>>()
  let emptyRows = 0

  for (const [file, { rows }] of sheets.entries()) {
    const keys = new Set<string>()

    for (const row of rows) {
      if (row.size === 0) {
        emptyRows += 1
        continue
      }

      const value = row.get(keyColumn)

      if (value === undefined) {
        throw new ImportRefusal(`${position}, arquivo ${file + 1}: linha preenchida sem a chave`)
      }

      const key = String(value)

      if (keys.has(key)) {
        throw new ImportRefusal(`${position}, arquivo ${file + 1}: chave repetida no mesmo arquivo`)
      }

      keys.add(key)

      const cells = merged.get(key) ?? new Map<string, [string, SheetValue]>()

      for (const cell of row) {
        cells.set(JSON.stringify(cell), cell)
      }

      merged.set(key, cells)
    }
  }

  return { merged, emptyRows }
}

export function readSheetSet(set: SheetSet, position: string) {
  const sheets = set.files.map((path, file) => readSheet(path, `${position}, arquivo ${file + 1}`))

  requireColumn(sheets, set.titleColumn, `${position}: nenhum arquivo tem a coluna de título do manifesto`)
  requireColumn(sheets, set.linkColumn, `${position}: nenhum arquivo tem a coluna de link do manifesto`)

  const { merged, emptyRows } = mergeByKey(sheets, set.keyColumn, position)
  const items = [...merged].map(([key, cells]) =>
    buildSheetItem({ ...set, itemKey: `${set.keyPrefix}:${key}`, cells: [...cells.values()] }),
  )

  return { items, emptyRows }
}
