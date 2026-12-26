import type { InstagramFormat } from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import type {
  InstagramAccountType,
  InstagramClaudeReading,
  InstagramPostFacts,
  InstagramPostTopic,
  InstagramPublishedAtSource,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import type { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'

export type InstagramTopicDelivery = Omit<InstagramPostTopic, 'collectionId' | 'code'>

export interface InstagramPostDelivery {
  link: string
  readAt: string
  account?: string | null
  accountType?: InstagramAccountType | null
  language?: InstagramLanguage | null
  publishedAt: string
  publishedAtSource: InstagramPublishedAtSource
  format: InstagramFormat
  unavailableSince?: string | null
  topics?: InstagramTopicDelivery[]
  facts?: Partial<InstagramPostFacts>
  claudeReading?: Partial<InstagramClaudeReading>
  notMeasured?: Record<string, string>
}
