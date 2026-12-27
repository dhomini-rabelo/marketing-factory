import { ID } from '@domain/base'
import {
  InstagramExternalPageKey,
  InstagramExternalPageRepository,
} from '@domain/competitor-analysis/application/repositories/instagram-external-page'
import type { InstagramExternalPage } from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

export class InMemoryInstagramExternalPageRepository extends InstagramExternalPageRepository {
  public pages: InstagramExternalPage[] = []

  async find(key: InstagramExternalPageKey): Promise<InstagramExternalPage | null> {
    const pages = await this.list(key.collectionId)

    return pages.find((page) => page.url === key.url) ?? null
  }

  async list(collectionId: ID): Promise<InstagramExternalPage[]> {
    return this.pages.filter((page) => page.collectionId.isEqual(collectionId))
  }

  async save(page: InstagramExternalPage): Promise<void> {
    const stored = await this.find(page)

    this.pages =
      stored === null
        ? [...this.pages, page]
        : this.pages.map((other) => (other === stored ? page : other))
  }
}
