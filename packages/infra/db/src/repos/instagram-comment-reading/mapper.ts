import { createID } from '@domain/base'
import {
  InstagramComment,
  InstagramCommentKind,
  InstagramCommentReading,
} from '@domain/competitor-analysis'
import { toEnumMember } from '@infra/db/repos/_base/enum-member'

export type InstagramCommentReadingRecord = {
  collectionId: string
  code: string
  readAt: string
  data: string
  notMeasured: string
}

type StoredCommentReadingData = {
  comments: InstagramComment[] | null
}

export class InstagramCommentReadingMapper {
  static toDomain(record: InstagramCommentReadingRecord): InstagramCommentReading {
    const data = JSON.parse(record.data) as StoredCommentReadingData
    const comments =
      data.comments?.map((comment) => ({
        ...comment,
        kind: toEnumMember(InstagramCommentKind, comment.kind),
      })) ?? null

    return {
      collectionId: createID(record.collectionId),
      code: record.code,
      readAt: new Date(record.readAt),
      comments,
      notMeasured: JSON.parse(record.notMeasured) as Record<string, string>,
    }
  }

  static toPersistence(reading: InstagramCommentReading): InstagramCommentReadingRecord {
    const { collectionId, code, readAt, notMeasured, ...data } = reading

    return {
      collectionId: collectionId.toValue(),
      code,
      readAt: readAt.toISOString(),
      data: JSON.stringify(data),
      notMeasured: JSON.stringify(notMeasured),
    }
  }
}
