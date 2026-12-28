import { ResearchMaterialKind, type ResearchMaterialItem } from '@domain/competitor-analysis'
import { buildSheetItem } from './build-sheet-item'
import { ImportRefusal } from './import-refusal'
import { readLinesSheet } from './read-lines-sheet'
import type { SheetRow } from './sheet'

const ADDRESS_FIELD = 'url'
const FIELDS_OF_EMPTY_LINE = new Set(['video', 'photo'])
const POST_ID = /^https?:\/\/(?:www\.)?(?:x|twitter)\.com\/[^?#]*\/status\/(\d+)(?=$|[/?#])/

function findPostId(row: SheetRow, position: string) {
  const address = row.get(ADDRESS_FIELD)

  if (address === undefined) {
    throw new ImportRefusal(`${position}: linha preenchida sem o endereço do post`)
  }

  const id = POST_ID.exec(String(address))?.[1]

  if (id === undefined) {
    throw new ImportRefusal(`${position}: endereço sem o id de um post do X`)
  }

  return id
}

function toContent(row: SheetRow) {
  return JSON.stringify([...row].sort(([first], [second]) => first.localeCompare(second)))
}

export function readPostSet(path: string, position: string) {
  const posts = new Map<string, { content: string; item: ResearchMaterialItem }>()
  let emptyRows = 0
  let repeatedRows = 0

  for (const [index, row] of readLinesSheet(path, position).entries()) {
    if ([...row.keys()].every((field) => FIELDS_OF_EMPTY_LINE.has(field))) {
      emptyRows += 1
      continue
    }

    const line = `${position}, linha ${index + 1}`
    const id = findPostId(row, line)
    const content = toContent(row)
    const saved = posts.get(id)

    if (saved) {
      if (saved.content !== content) {
        throw new ImportRefusal(`${line}: post repetido com conteúdo diferente`)
      }

      repeatedRows += 1
      continue
    }

    const item = buildSheetItem({
      kind: ResearchMaterialKind.POST,
      itemKey: id,
      cells: [...row],
      keyColumn: ADDRESS_FIELD,
      linkColumn: ADDRESS_FIELD,
    })

    posts.set(id, { content, item })
  }

  return { items: [...posts.values()].map(({ item }) => item), emptyRows, repeatedRows }
}
