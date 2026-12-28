import { readFileSync } from 'node:fs'
import { z } from 'zod'
import { ImportRefusal } from './import-refusal'
import { refuseInexactNumbers } from './refuse-inexact-numbers'
import type { SheetRow } from './sheet'
import { toFilledEntry } from './to-filled-entry'

const recordSchema = z.record(z.string(), z.unknown())

function parseLine(line: string, position: string) {
  const refusal = new ImportRefusal(`${position}: Arquivo inválido; esperado um registro JSON por linha`)

  try {
    const record = recordSchema.safeParse(JSON.parse(line))

    if (record.success) {
      return record.data
    }
  } catch {
    throw refusal
  }

  throw refusal
}

export function readLinesSheet(path: string, position: string): SheetRow[] {
  const lines = readFileSync(path, 'utf8').split(/\r?\n/)

  if (lines.at(-1) === '') {
    lines.pop()
  }

  return lines.map((line, index) => {
    if (line.trim() === '') {
      return new Map()
    }

    const linePosition = `${position}, linha ${index + 1}`
    const record = parseLine(line, linePosition)

    refuseInexactNumbers(line, linePosition)

    return new Map(Object.entries(record).flatMap(toFilledEntry))
  })
}
