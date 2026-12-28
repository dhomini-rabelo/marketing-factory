import { readFileSync } from 'node:fs'
import { z } from 'zod'
import { ResearchMaterialKind, type ResearchMaterialItem } from '@domain/competitor-analysis'
import { buildSheetItem } from './build-sheet-item'
import { ImportRefusal } from './import-refusal'
import { refuseInexactNumbers } from './refuse-inexact-numbers'
import { toFilledEntry } from './to-filled-entry'

const SLUG_FIELD = 'slug'
const NAME_FIELD = 'competitor'
const LINK_FIELD = 'linkedinUrl'
const READ_AT_FIELD = 'collectedAt'
const DAY_LENGTH = 'AAAA-MM-DD'.length
const LINKEDIN_ADDRESS = /^https?:\/\/(?:[a-z0-9-]+\.)*linkedin\.com\//i

const pageListSchema = z.strictObject({
  projectId: z.string().optional(),
  projectName: z.string().optional(),
  apiBaseUsed: z.string().optional(),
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

type PageOptions = { page: Record<string, unknown>; readAt: string | undefined; position: string }

function buildPageItem({ page, readAt, position }: PageOptions): ResearchMaterialItem {
  const pageReadAt = new Map(Object.entries(page).flatMap(toFilledEntry)).get(READ_AT_FIELD)
  const row = new Map(Object.entries({ ...page, [READ_AT_FIELD]: pageReadAt ?? readAt }).flatMap(toFilledEntry))
  const collectedAt = row.get(READ_AT_FIELD)
  const slug = row.get(SLUG_FIELD)
  const link = row.get(LINK_FIELD)

  if (slug === undefined) {
    throw new ImportRefusal(`${position}: sem o slug`)
  }

  if (link !== undefined && !LINKEDIN_ADDRESS.test(String(link).trim())) {
    throw new ImportRefusal(`${position}: endereço fora do LinkedIn`)
  }

  const item = buildSheetItem({
    kind: ResearchMaterialKind.PAGE,
    itemKey: String(slug),
    cells: [...row],
    keyColumn: SLUG_FIELD,
    titleColumn: NAME_FIELD,
    linkColumn: LINK_FIELD,
  })

  return { ...item, collectedAt: collectedAt === undefined ? null : String(collectedAt).slice(0, DAY_LENGTH) }
}

type PageListOptions = { path: string; position: string; projectId: string }

export function readPageList({ path, position, projectId }: PageListOptions) {
  const content = readFileSync(path, 'utf8')
  const { projectId: collectedFor, collectedAt, competitors } = parsePageList(content, position)

  if (collectedFor?.trim() && collectedFor.trim() !== projectId) {
    throw new ImportRefusal(`${position}: a coleta é de outro projeto, não do destino da carga`)
  }

  refuseInexactNumbers(content, position)

  return competitors.map((page, index) =>
    buildPageItem({ page, readAt: collectedAt, position: `${position}, página ${index + 1}` }),
  )
}
