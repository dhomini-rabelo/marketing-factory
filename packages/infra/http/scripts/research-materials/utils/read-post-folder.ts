import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { ResearchMaterialKind, type ResearchMaterialItem } from '@domain/competitor-analysis'
import { buildSheetItem } from './build-sheet-item'
import { ImportRefusal } from './import-refusal'
import { toFilledEntry } from './to-filled-entry'

const POSTS_FOLDER = 'posts'
const POST_EXTENSION = '.json'
const CODE_FIELD = 'codigo'
const LINK_FIELD = 'link'
const READ_AT_FIELD = 'lido_em'
const DAY_LENGTH = 'AAAA-MM-DD'.length

const recordSchema = z.record(z.string(), z.unknown())

function parsePost(content: string, position: string) {
  const refusal = new ImportRefusal(`${position}: Arquivo inválido; esperado um registro JSON`)

  try {
    const record = recordSchema.safeParse(JSON.parse(content))

    if (record.success) {
      return record.data
    }
  } catch {
    throw refusal
  }

  throw refusal
}

function buildPostItem(content: string, position: string): ResearchMaterialItem {
  const row = new Map(Object.entries(parsePost(content, position)).flatMap(toFilledEntry))
  const code = row.get(CODE_FIELD)
  const readAt = row.get(READ_AT_FIELD)

  if (code === undefined) {
    throw new ImportRefusal(`${position}: post sem o código`)
  }

  const item = buildSheetItem({
    kind: ResearchMaterialKind.POST,
    itemKey: String(code),
    cells: [...row],
    keyColumn: CODE_FIELD,
    linkColumn: LINK_FIELD,
  })

  return { ...item, collectedAt: readAt === undefined ? null : String(readAt).slice(0, DAY_LENGTH) }
}

export function readPostFolder(folder: string, position: string) {
  const postsFolder = join(folder, POSTS_FOLDER)

  if (!existsSync(postsFolder)) {
    throw new ImportRefusal(`${position}: pasta sem a subpasta ${POSTS_FOLDER}`)
  }

  const names = readdirSync(postsFolder).filter((name) => name.endsWith(POST_EXTENSION))

  return names
    .sort()
    .map((name, index) =>
      buildPostItem(readFileSync(join(postsFolder, name), 'utf8'), `${position}, arquivo ${index + 1}`),
    )
}
