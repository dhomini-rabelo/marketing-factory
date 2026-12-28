import { z } from 'zod'
import { ImportRefusal } from './import-refusal'
import type { Sheet, SheetValue } from './sheet'

const listSchema = z.array(z.record(z.string(), z.unknown()))

function parseList(content: string, position: string) {
  const refusal = new ImportRefusal(`${position}: Arquivo inválido; esperada uma lista JSON de registros`)

  try {
    const list = listSchema.safeParse(JSON.parse(content))

    if (list.success) {
      return list.data
    }
  } catch {
    throw refusal
  }

  throw refusal
}

function toFilledEntry([column, value]: [string, unknown]): [string, SheetValue][] {
  if (value === null || value === undefined) {
    return []
  }

  if (typeof value === 'string') {
    return value.trim() === '' ? [] : [[column, value]]
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return [[column, value]]
  }

  return [[column, JSON.stringify(value)]]
}

export function readListSheet(content: string, position: string): Sheet {
  const records = parseList(content, position)

  return {
    columns: [...new Set(records.flatMap((record) => Object.keys(record)))],
    rows: records.map((record) => new Map(Object.entries(record).flatMap(toFilledEntry))),
  }
}
