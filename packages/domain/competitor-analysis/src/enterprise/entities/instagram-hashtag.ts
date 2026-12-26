import { ID } from '@domain/base'
import type { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import type { InstagramTopic } from '@domain/competitor-analysis/enterprise/entities/instagram-topic'

export enum InstagramHashtagStatus {
  APPROVED = 'approved',
  REJECTED = 'rejected',
  NOT_OPENED = 'not-opened',
}

export interface InstagramHashtag {
  collectionId: ID
  tag: string
  topic: InstagramTopic
  language: InstagramLanguage | null
  status: InstagramHashtagStatus
  reason: string | null
}
