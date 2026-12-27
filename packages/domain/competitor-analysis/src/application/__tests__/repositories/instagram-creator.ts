import { ID } from '@domain/base'
import {
  InstagramCreatorKey,
  InstagramCreatorRepository,
} from '@domain/competitor-analysis/application/repositories/instagram-creator'
import type { InstagramCreator } from '@domain/competitor-analysis/enterprise/entities/instagram-creator'

export class InMemoryInstagramCreatorRepository extends InstagramCreatorRepository {
  public creators: InstagramCreator[] = []

  async find(key: InstagramCreatorKey): Promise<InstagramCreator | null> {
    const creators = await this.list(key.collectionId)

    return creators.find((creator) => creator.handle === key.handle) ?? null
  }

  async list(collectionId: ID): Promise<InstagramCreator[]> {
    return this.creators.filter((creator) => creator.collectionId.isEqual(collectionId))
  }

  async save(creator: InstagramCreator): Promise<void> {
    const stored = await this.find(creator)

    this.creators =
      stored === null
        ? [...this.creators, creator]
        : this.creators.map((other) => (other === stored ? creator : other))
  }
}
