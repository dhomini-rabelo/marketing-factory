import { ID } from '@domain/base'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import {
  InstagramSessionKey,
  InstagramSessionRepository,
  InstagramSessionState,
} from '@domain/competitor-analysis/application/repositories/instagram-session'
import { InstagramHashtag } from '@domain/competitor-analysis/enterprise/entities/instagram-hashtag'
import { InstagramLink } from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import { InstagramProfile } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import {
  InstagramSession,
  InstagramSessionPage,
} from '@domain/competitor-analysis/enterprise/entities/instagram-session'

export class InMemoryInstagramSessionRepository extends InstagramSessionRepository {
  public sessions: InstagramSession[] = []
  public pages: InstagramSessionPage[] = []
  public profiles: InstagramProfile[] = []
  public hashtags: InstagramHashtag[] = []
  public links: InstagramLink[] = []

  constructor(private readonly instagramCollection: InMemoryInstagramCollectionRepository) {
    super()
  }

  async findSession(key: InstagramSessionKey): Promise<InstagramSession | null> {
    const sessions = await this.listSessions(key.collectionId)
    const session = sessions.find(({ step, number }) => step === key.step && number === key.number)

    return session ?? null
  }

  async listSessions(collectionId: ID): Promise<InstagramSession[]> {
    return this.filterByCollection(this.sessions, collectionId).sort(
      (first, second) => first.step - second.step || first.number - second.number,
    )
  }

  async listPages(collectionId: ID): Promise<InstagramSessionPage[]> {
    return this.filterByCollection(this.pages, collectionId).sort(
      (first, second) =>
        first.step - second.step ||
        first.sessionNumber - second.sessionNumber ||
        first.number - second.number,
    )
  }

  async listProfiles(collectionId: ID): Promise<InstagramProfile[]> {
    return this.filterByCollection(this.profiles, collectionId)
  }

  async listHashtags(collectionId: ID): Promise<InstagramHashtag[]> {
    return this.filterByCollection(this.hashtags, collectionId)
  }

  async listLinks(collectionId: ID): Promise<InstagramLink[]> {
    return this.filterByCollection(this.links, collectionId)
  }

  async saveSession(state: InstagramSessionState): Promise<void> {
    this.replaceCollection(state)
    this.sessions = this.upsert(this.sessions, [state.session], ({ step, number }) => [step, number])
    this.pages = this.upsert(this.pages, state.pages, (page) => [
      page.step,
      page.sessionNumber,
      page.number,
    ])
    this.profiles = this.upsert(this.profiles, state.profiles, ({ handle }) => [handle])
    this.hashtags = this.upsert(this.hashtags, state.hashtags, ({ tag }) => [tag])
    this.links = this.upsert(this.links, state.links, ({ origin, source, code }) => [
      origin,
      source,
      code,
    ])
  }

  private replaceCollection({ collection }: InstagramSessionState): void {
    this.instagramCollection.collections = this.instagramCollection.collections.map((stored) =>
      stored.id.isEqual(collection.id) ? collection : stored,
    )
  }

  private filterByCollection<Row extends { collectionId: ID }>(
    rows: Row[],
    collectionId: ID,
  ): Row[] {
    return rows.filter((row) => row.collectionId.isEqual(collectionId))
  }

  private upsert<Row extends { collectionId: ID }>(
    rows: Row[],
    saved: Row[],
    readKey: (row: Row) => (string | number)[],
  ): Row[] {
    const identify = (row: Row) => JSON.stringify([row.collectionId.toValue(), ...readKey(row)])
    const rowsByKey = new Map([...rows, ...saved].map((row) => [identify(row), row]))

    return [...rowsByKey.values()]
  }
}
