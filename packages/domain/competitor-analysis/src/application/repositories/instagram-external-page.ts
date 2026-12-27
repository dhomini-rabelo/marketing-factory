import { ID } from '@domain/base'
import type { InstagramExternalPage } from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

export type InstagramExternalPageKey = {
  collectionId: ID
  url: string
}

export abstract class InstagramExternalPageRepository {
  abstract find(key: InstagramExternalPageKey): Promise<InstagramExternalPage | null>
  abstract list(collectionId: ID): Promise<InstagramExternalPage[]>
  abstract save(page: InstagramExternalPage): Promise<void>
}
