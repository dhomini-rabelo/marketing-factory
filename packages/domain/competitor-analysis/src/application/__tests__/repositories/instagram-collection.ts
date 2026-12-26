import { ID } from '@domain/base'
import { InstagramCollectionRepository } from '@domain/competitor-analysis/application/repositories/instagram-collection'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'

export class InMemoryInstagramCollectionRepository extends InstagramCollectionRepository {
  public collections: InstagramCollection[] = []

  async createCollection(collection: InstagramCollection): Promise<InstagramCollection> {
    this.collections.push(collection)
    return collection
  }

  async findCollection(input: {
    projectId: ID
    collectionId?: ID
  }): Promise<InstagramCollection | null> {
    const collections = await this.listCollections(input.projectId)
    const { collectionId } = input

    if (!collectionId) {
      return collections.at(-1) ?? null
    }

    return collections.find((collection) => collection.id.isEqual(collectionId)) ?? null
  }

  async listCollections(projectId: ID): Promise<InstagramCollection[]> {
    return this.collections
      .filter((collection) => collection.props.projectId.isEqual(projectId))
      .sort((first, second) => first.props.startedAt.getTime() - second.props.startedAt.getTime())
  }
}
