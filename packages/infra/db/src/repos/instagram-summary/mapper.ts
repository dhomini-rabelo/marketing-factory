import { createID } from '@domain/base'
import type { InstagramSummary } from '@domain/competitor-analysis'

export type InstagramSummaryRecord = {
  collectionId: string
  updatedAt: string
  data: string
}

type StoredSummaryData = Omit<InstagramSummary, 'collectionId' | 'updatedAt'>

export class InstagramSummaryMapper {
  static toDomain(record: InstagramSummaryRecord): InstagramSummary {
    const data = JSON.parse(record.data) as StoredSummaryData

    return {
      ...data,
      collectionId: createID(record.collectionId),
      updatedAt: new Date(record.updatedAt),
    }
  }

  static toPersistence(summary: InstagramSummary): InstagramSummaryRecord {
    const { collectionId, updatedAt, ...data } = summary

    return {
      collectionId: collectionId.toValue(),
      updatedAt: updatedAt.toISOString(),
      data: JSON.stringify(data),
    }
  }
}
