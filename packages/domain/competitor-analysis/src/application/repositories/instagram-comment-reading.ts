import { ID } from '@domain/base'
import type { InstagramCommentReading } from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'

export type InstagramCommentReadingKey = {
  collectionId: ID
  code: string
}

export abstract class InstagramCommentReadingRepository {
  abstract find(key: InstagramCommentReadingKey): Promise<InstagramCommentReading | null>
  abstract list(collectionId: ID): Promise<InstagramCommentReading[]>
  abstract save(reading: InstagramCommentReading): Promise<void>
}
