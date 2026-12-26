import { ID } from '@domain/base'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'

export abstract class InstagramCollectionRepository {
  abstract createCollection(collection: InstagramCollection): Promise<InstagramCollection>
  abstract findCollection(input: {
    projectId: ID
    collectionId?: ID
  }): Promise<InstagramCollection | null>
  abstract listCollections(projectId: ID): Promise<InstagramCollection[]>
}
