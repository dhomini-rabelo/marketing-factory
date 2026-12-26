import type { InstagramHashtagStatus } from '@domain/competitor-analysis/enterprise/entities/instagram-hashtag'
import type {
  InstagramFormat,
  InstagramLinkOrigin,
} from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import type { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import type {
  InstagramMissingPart,
  InstagramPlace,
  InstagramRecordType,
  InstagramUnmeasuredItem,
} from '@domain/competitor-analysis/enterprise/entities/instagram-session'
import type { InstagramTopic } from '@domain/competitor-analysis/enterprise/entities/instagram-topic'

export type InstagramPageEntry = {
  number: number
  url: string
  place: InstagramPlace
}

export type InstagramHashtagRecord = {
  type: InstagramRecordType.HASHTAG
  tag: string
  topic: InstagramTopic
  language?: InstagramLanguage | null
  status: InstagramHashtagStatus
  reason?: string | null
}

export type InstagramProfileRecord = {
  type: InstagramRecordType.PROFILE
  handle: string
  competitorId?: string | null
  confirmationEvidence?: string | null
  language?: InstagramLanguage | null
  followers?: number | null
  followersReadAt?: string | null
  followersSource?: string | null
  notMeasured?: Record<string, string>
}

export type InstagramOpenedVideoRecord = {
  author?: string | null
  publishedAtText?: string | null
  language?: InstagramLanguage | null
  likesText?: string | null
  commentsText?: string | null
  matchesTopic?: boolean | null
  reason?: string | null
  caption?: string | null
}

export type InstagramLinkRecord = {
  type: InstagramRecordType.LINK
  origin: InstagramLinkOrigin
  source: string
  position: number
  format: InstagramFormat
  link: string
  videoTabViews?: number | null
  videoTabViewsReason?: string | null
  openedVideo?: InstagramOpenedVideoRecord | null
}

export type InstagramSessionRecord =
  | InstagramHashtagRecord
  | InstagramProfileRecord
  | InstagramLinkRecord

export type InstagramSessionBlock = {
  collectionStartedAt: string
  step: number
  session: number
  readAt: string
  pages: InstagramPageEntry[]
  records: InstagramSessionRecord[]
  notMeasured: InstagramUnmeasuredItem[]
  notice: string | null
  missing: InstagramMissingPart[]
  recordCount?: number
  end?: boolean
}
