import { ID } from '@domain/base'
import type { InstagramSummary } from '@domain/competitor-analysis/enterprise/entities/instagram-summary'

export abstract class InstagramSummaryRepository {
  abstract find(collectionId: ID): Promise<InstagramSummary | null>
  abstract save(summary: InstagramSummary): Promise<void>
}
