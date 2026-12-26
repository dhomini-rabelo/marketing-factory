import { ID } from '@domain/base'

export enum InstagramLanguage {
  PORTUGUESE = 'pt',
  ENGLISH = 'en',
  OTHER = 'other',
}

export interface InstagramProfile {
  collectionId: ID
  handle: string
  competitorId: ID | null
  confirmationEvidence: string | null
  language: InstagramLanguage | null
  followers: number | null
  followersReadAt: Date | null
  followersSource: string | null
  notMeasured: Record<string, string>
}
