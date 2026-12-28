import { z } from 'zod'
import { ImportRefusal } from './import-refusal'
import type { Sheet } from './sheet'
import { toFilledEntry } from './to-filled-entry'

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

export function readListSheet(content: string, position: string): Sheet {
  const records = parseList(content, position)

  return {
    columns: [...new Set(records.flatMap((record) => Object.keys(record)))],
    rows: records.map((record) => new Map(Object.entries(record).flatMap(toFilledEntry))),
  }
}
