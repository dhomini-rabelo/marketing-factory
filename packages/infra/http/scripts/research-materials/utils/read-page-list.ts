import { readFileSync } from 'node:fs'
import { z } from 'zod'
import { ResearchMaterialKind, type ResearchMaterialItem } from '@domain/competitor-analysis'
import { buildSheetItem } from './build-sheet-item'
import { ImportRefusal } from './import-refusal'
import { toFilledEntry } from './to-filled-entry'

const SLUG_FIELD = 'slug'
const NAME_FIELD = 'competitor'
const LINK_FIELD = 'linkedinUrl'
const READ_AT_FIELD = 'collectedAt'
const DAY_LENGTH = 'AAAA-MM-DD'.length

const pageListSchema = z.object({
  collectedAt: z.string().optional(),
  competitors: z.array(z.record(z.string(), z.unknown())),
})

function parsePageList(content: string, position: string) {
  const refusal = new ImportRefusal(
    `${position}: Arquivo inválido; esperado um registro JSON com a lista de concorrentes`,
  )

  try {
    const pageList = pageListSchema.safeParse(JSON.parse(content))

    if (pageList.success) {
      return pageList.data
    }
  } catch {
    throw refusal
  }

  throw refusal
}

function buildPageItem(
  page: Record<string, unknown>,
  readAt: string | undefined,
  position: string,
): ResearchMaterialItem {
  const row = new Map(Object.entries({ ...page, [READ_AT_FIELD]: readAt }).flatMap(toFilledEntry))
  const slug = row.get(SLUG_FIELD)

  if (slug === undefined) {
    throw new ImportRefusal(`${position}: sem o slug`)
  }

  const item = buildSheetItem({
    kind: ResearchMaterialKind.PAGE,
    itemKey: String(slug),
    cells: [...row],
    keyColumn: SLUG_FIELD,
    titleColumn: NAME_FIELD,
    linkColumn: LINK_FIELD,
  })

  return { ...item, collectedAt: readAt?.slice(0, DAY_LENGTH) ?? null }
}

export function readPageList(path: string, position: string) {
  const { collectedAt, competitors } = parsePageList(readFileSync(path, 'utf8'), position)

  return competitors.map((page, index) => buildPageItem(page, collectedAt, `${position}, página ${index + 1}`))
}
