import { ID } from '@domain/base'
import type { InstagramCreator } from '@domain/competitor-analysis/enterprise/entities/instagram-creator'

export type InstagramCreatorKey = {
  collectionId: ID
  handle: string
}

export abstract class InstagramCreatorRepository {
  abstract find(key: InstagramCreatorKey): Promise<InstagramCreator | null>
  abstract list(collectionId: ID): Promise<InstagramCreator[]>
  abstract save(creator: InstagramCreator): Promise<void>
}
