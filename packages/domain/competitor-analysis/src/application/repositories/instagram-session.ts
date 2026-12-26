import { ID } from '@domain/base'
import type { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import type { InstagramHashtag } from '@domain/competitor-analysis/enterprise/entities/instagram-hashtag'
import type { InstagramLink } from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import type { InstagramProfile } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import type {
  InstagramSession,
  InstagramSessionPage,
} from '@domain/competitor-analysis/enterprise/entities/instagram-session'

export type InstagramSessionKey = {
  collectionId: ID
  step: number
  number: number
}

export type InstagramSessionState = {
  collection: InstagramCollection
  session: InstagramSession
  pages: InstagramSessionPage[]
  profiles: InstagramProfile[]
  hashtags: InstagramHashtag[]
  links: InstagramLink[]
}

export abstract class InstagramSessionRepository {
  abstract findSession(key: InstagramSessionKey): Promise<InstagramSession | null>
  abstract listSessions(collectionId: ID): Promise<InstagramSession[]>
  abstract listPages(collectionId: ID): Promise<InstagramSessionPage[]>
  abstract listProfiles(collectionId: ID): Promise<InstagramProfile[]>
  abstract listHashtags(collectionId: ID): Promise<InstagramHashtag[]>
  abstract listLinks(collectionId: ID): Promise<InstagramLink[]>
  abstract saveSession(state: InstagramSessionState): Promise<void>
}
