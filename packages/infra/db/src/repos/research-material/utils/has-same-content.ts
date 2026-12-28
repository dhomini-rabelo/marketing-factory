import { isDeepStrictEqual } from 'node:util'
import type { ResearchMaterialRecord } from '@infra/db/repos/research-material/mapper'

function toContent(record: ResearchMaterialRecord) {
  return {
    title: record.title,
    link: record.link,
    collectedAt: record.collectedAt,
    data: JSON.parse(record.data) as unknown,
  }
}

export function hasSameContent(saved: ResearchMaterialRecord, sent: ResearchMaterialRecord): boolean {
  return isDeepStrictEqual(toContent(saved), toContent(sent))
}
