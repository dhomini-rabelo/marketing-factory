import { ID } from '@domain/base'
import type { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'

export enum InstagramLinkOrigin {
  HASHTAG = 'hashtag',
  VIDEO_TAB = 'video-tab',
  TAGGED = 'tagged',
}

export enum InstagramFormat {
  VIDEO = 'video',
  PHOTO = 'photo',
  CAROUSEL = 'carousel',
}

export interface InstagramOpenedVideo {
  author: string | null
  publishedAtText: string | null
  language: InstagramLanguage | null
  likesText: string | null
  commentsText: string | null
  matchesTopic: boolean | null
  reason: string | null
  caption: string | null
  likesReadAt: Date | null
  commentsReadAt: Date | null
}

export interface InstagramLink {
  collectionId: ID
  origin: InstagramLinkOrigin
  source: string
  code: string
  position: number
  format: InstagramFormat
  videoTabViews: number | null
  videoTabViewsReason: string | null
  readAt: Date
  openedVideo: InstagramOpenedVideo | null
}
