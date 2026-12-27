import { createID } from '@domain/base'
import {
  InstagramExternalExcerptKind,
  InstagramExternalFact,
  InstagramExternalMarket,
  InstagramExternalPage,
  InstagramExternalPageKind,
} from '@domain/competitor-analysis'
import { toEnumMember } from '@infra/db/repos/_base/enum-member'

export type InstagramExternalPageRecord = {
  collectionId: string
  url: string
  readAt: string
  data: string
  notMeasured: string
}

type StoredExternalPageData = {
  kind: string
  publisher: string | null
  unavailableReason: string | null
  facts: InstagramExternalFact[]
}

export class InstagramExternalPageMapper {
  static toDomain(record: InstagramExternalPageRecord): InstagramExternalPage {
    const data = JSON.parse(record.data) as StoredExternalPageData

    return {
      collectionId: createID(record.collectionId),
      url: record.url,
      readAt: new Date(record.readAt),
      kind: toEnumMember(InstagramExternalPageKind, data.kind),
      publisher: data.publisher,
      unavailableReason: data.unavailableReason,
      facts: data.facts.map((fact) => ({
        ...fact,
        excerptKind: toEnumMember(InstagramExternalExcerptKind, fact.excerptKind),
        market: fact.market === null ? null : toEnumMember(InstagramExternalMarket, fact.market),
      })),
      notMeasured: JSON.parse(record.notMeasured) as Record<string, string>,
    }
  }

  static toPersistence(page: InstagramExternalPage): InstagramExternalPageRecord {
    const { collectionId, url, readAt, notMeasured, ...data } = page

    return {
      collectionId: collectionId.toValue(),
      url,
      readAt: readAt.toISOString(),
      data: JSON.stringify(data),
      notMeasured: JSON.stringify(notMeasured),
    }
  }
}
