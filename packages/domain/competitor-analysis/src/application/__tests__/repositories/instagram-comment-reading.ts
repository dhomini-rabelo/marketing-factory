import { ID } from '@domain/base'
import {
  InstagramCommentReadingKey,
  InstagramCommentReadingRepository,
} from '@domain/competitor-analysis/application/repositories/instagram-comment-reading'
import type { InstagramCommentReading } from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'

export class InMemoryInstagramCommentReadingRepository extends InstagramCommentReadingRepository {
  public readings: InstagramCommentReading[] = []

  async find(key: InstagramCommentReadingKey): Promise<InstagramCommentReading | null> {
    const readings = await this.list(key.collectionId)

    return readings.find((reading) => reading.code === key.code) ?? null
  }

  async list(collectionId: ID): Promise<InstagramCommentReading[]> {
    return this.readings.filter((reading) => reading.collectionId.isEqual(collectionId))
  }

  async save(reading: InstagramCommentReading): Promise<void> {
    const stored = await this.find(reading)

    this.readings =
      stored === null
        ? [...this.readings, reading]
        : this.readings.map((other) => (other === stored ? reading : other))
  }
}
