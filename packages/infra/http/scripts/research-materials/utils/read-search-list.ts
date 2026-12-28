import { readFileSync } from 'node:fs'
import { z } from 'zod'
import { ResearchMaterialKind, type ResearchMaterialItem } from '@domain/competitor-analysis'
import { buildSheetItem } from './build-sheet-item'
import { ImportRefusal } from './import-refusal'
import { toFilledEntry } from './to-filled-entry'

const TEXT_FIELD = 'text'
const READ_AT_FIELD = 'ts'
const DAY_LENGTH = 'AAAA-MM-DD'.length

const searchListSchema = z.array(z.record(z.string(), z.unknown())).min(1)

function parseJson(content: string): unknown {
  try {
    return JSON.parse(content)
  } catch {
    return undefined
  }
}

function parseSearchList(content: string, position: string) {
  const searchList = searchListSchema.safeParse(parseJson(content))

  if (!searchList.success) {
    throw new ImportRefusal(`${position}: Arquivo inválido; esperada uma lista JSON de buscas`)
  }

  return searchList.data
}

function buildSearchItem(search: Record<string, unknown>, position: string): ResearchMaterialItem {
  const row = new Map(Object.entries(search).flatMap(toFilledEntry))
  const text = row.get(TEXT_FIELD)
  const readAt = row.get(READ_AT_FIELD)

  if (text === undefined) {
    throw new ImportRefusal(`${position}: sem o texto`)
  }

  const item = buildSheetItem({
    kind: ResearchMaterialKind.SEARCH,
    itemKey: String(text).trim(),
    cells: [...row],
    keyColumn: TEXT_FIELD,
    titleColumn: TEXT_FIELD,
  })

  return { ...item, collectedAt: readAt === undefined ? null : String(readAt).slice(0, DAY_LENGTH) }
}

export function readSearchList(path: string, position: string) {
  const searches = parseSearchList(readFileSync(path, 'utf8'), position)

  return searches.map((search, index) => buildSearchItem(search, `${position}, busca ${index + 1}`))
}
