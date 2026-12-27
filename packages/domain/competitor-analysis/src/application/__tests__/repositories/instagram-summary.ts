import { ID } from '@domain/base'
import { InstagramSummaryRepository } from '@domain/competitor-analysis/application/repositories/instagram-summary'
import type { InstagramSummary } from '@domain/competitor-analysis/enterprise/entities/instagram-summary'

export class InMemoryInstagramSummaryRepository extends InstagramSummaryRepository {
  public summaries: InstagramSummary[] = []

  async find(collectionId: ID): Promise<InstagramSummary | null> {
    return this.summaries.find((summary) => summary.collectionId.isEqual(collectionId)) ?? null
  }

  async save(summary: InstagramSummary): Promise<void> {
    const stored = await this.find(summary.collectionId)

    this.summaries =
      stored === null
        ? [...this.summaries, summary]
        : this.summaries.map((other) => (other === stored ? summary : other))
  }
}
