import { ID } from '@domain/base'
import type { InstagramAccountType } from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import type { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'

export enum InstagramCreatorArea {
  SALES = 'sales',
  PRODUCTIVITY = 'productivity',
  CAREER = 'career',
  TECHNOLOGY = 'technology',
  OTHER = 'other',
}

export enum InstagramCreatorFoundThroughKind {
  HASHTAG = 'hashtag',
  TAGGED = 'tagged',
  VIDEO_TAB = 'video-tab',
  WEB_SEARCH = 'web-search',
  EXTERNAL_LIST = 'external-list',
}

export enum InstagramCreatorConnectionKind {
  TAG = 'tag',
  JOINT_POST = 'joint-post',
  PAID_PARTNERSHIP = 'paid-partnership',
  COUPON = 'coupon',
  DECLARED_IN_BIO = 'declared-in-bio',
}

export enum InstagramCreatorFollowersOrigin {
  DELIVERY = 'delivery',
  PROFILE = 'profile',
  POST = 'post',
}

export enum InstagramCreatorVideoExclusion {
  CHOSEN_FROM_VIDEO_TAB = 'chosen-from-video-tab',
  NOT_FOUND_BY_HASHTAG_OR_TAGGED = 'not-found-by-hashtag-or-tagged',
}

export enum InstagramCreatorUnmeasuredReason {
  NO_LIBRARY_POSTS = 'no-library-posts',
  MENTIONED_BRANDS_NOT_MEASURED = 'mentioned-brands-not-measured',
}

export interface InstagramCreatorFollowers {
  value: number
  asPublished: string
  readAt: Date
  sourceUrl: string
  dateOnSource: string | null
  isInstagramOnly: true
}

export interface InstagramCreatorFoundThrough {
  kind: InstagramCreatorFoundThroughKind
  source: string
  url: string | null
  foundAt: Date
}

export interface InstagramCreatorConnection {
  kind: InstagramCreatorConnectionKind
  brand: string
  url: string
  readAt: Date
}

export interface InstagramCreator {
  collectionId: ID
  handle: string
  language: InstagramLanguage
  readAt: Date
  accountType: InstagramAccountType | null
  area: InstagramCreatorArea | null
  areaDetail: string | null
  audience: string | null
  profileUnavailable: boolean | null
  followers: InstagramCreatorFollowers | null
  foundThrough: InstagramCreatorFoundThrough[]
  connections: InstagramCreatorConnection[] | null
  hasPartnershipNotice: boolean | null
  notMeasured: Record<string, string>
}
