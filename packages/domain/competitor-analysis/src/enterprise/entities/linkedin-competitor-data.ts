import { Entity, ID } from '@domain/base'

export type LinkedinPostFormat =
  | 'text'
  | 'image'
  | 'carousel'
  | 'video'
  | 'poll'
  | 'article'
  | 'document'
  | 'other'

export type LinkedinSeniority = 'c-level' | 'director' | 'manager' | 'specialist' | 'other' | 'unknown'

export type LinkedinEngagementKind = 'comment' | 'reaction' | 'repost'

export type LinkedinPostsStatus = 'read' | 'not_visible' | 'none_in_window' | 'not_read'

export type LinkedinNewsletterStatus = 'has' | 'none' | 'not_seen'

export type LinkedinCompetitorStatus = 'complete' | 'partial'

export type LinkedinReadingKey = 'format' | 'topics' | 'frequency' | 'tone' | 'cta' | 'topPost'

export type LinkedinReadingAnswer = {
  text: string
  kind: 'fact' | 'hypothesis'
  url?: string | null
}

export type LinkedinReading = Record<LinkedinReadingKey, LinkedinReadingAnswer>

export type LinkedinPost = {
  publishedAt: string
  format: LinkedinPostFormat
  text: string
  textTruncated: boolean
  links: string[]
  hashtags: string[]
  reactions: number | null
  comments: number | null
  reposts: number | null
  author: string
  isRepost: boolean
  isPinned: boolean
  url: string
}

export type LinkedinLabelCount = {
  label: string
  count: number
}

export type LinkedinRoleComments = {
  role: string
  seniority: LinkedinSeniority
  comments: number
}

export type LinkedinRepresentativePost = Pick<
  LinkedinPost,
  | 'publishedAt'
  | 'format'
  | 'text'
  | 'textTruncated'
  | 'reactions'
  | 'comments'
  | 'reposts'
  | 'isRepost'
  | 'url'
>

export type LinkedinRepresentative = {
  name: string
  title: string
  seniority: LinkedinSeniority
  profileUrl: string | null
  engagement: Array<{ postUrl: string; kind: LinkedinEngagementKind }>
  postsStatus: LinkedinPostsStatus
  posts: LinkedinRepresentativePost[]
  reading: LinkedinReadingAnswer | null
}

export type LinkedinPeople = {
  sample: {
    postsRead: number
    commentsRead: number
    reactionsListRead: boolean
  }
  audience: {
    basis: 'commenters' | 'commenters-and-reactors'
    roles: LinkedinLabelCount[]
    sectors: LinkedinLabelCount[]
    note: string
  } | null
  commenters: {
    byRole: LinkedinRoleComments[]
    unknownRole: number
  } | null
  representatives: LinkedinRepresentative[]
}

export type LinkedinNewsletterEdition = {
  title: string
  publishedAt: string | null
  url: string | null
}

export type LinkedinNewsletterItem = {
  name: string
  url: string | null
  frequency: string | null
  subscribers: number | null
  editions: LinkedinNewsletterEdition[]
  reading: LinkedinReadingAnswer | null
}

export type LinkedinNewsletter = {
  status: LinkedinNewsletterStatus
  items: LinkedinNewsletterItem[]
  note: string | null
}

export type LinkedinCompetitorPayload = {
  schema: string
  collectedAt: string
  competitor: string
  pageUrl: string
  followers: number | null
  status: LinkedinCompetitorStatus
  limits: { notes: string[]; [key: string]: unknown }
  posts: LinkedinPost[]
  reading: LinkedinReading
  people?: LinkedinPeople
  newsletter?: LinkedinNewsletter
}

export interface LinkedinCompetitorDataProps {
  projectId: ID
  name: string
  normalizedName: string
  data: LinkedinCompetitorPayload
}

export interface LinkedinCompetitorSummary {
  name: string
  normalizedName: string
  status: LinkedinCompetitorStatus
  followers: number | null
  collectedAt: string
  postCount: number
}

export class LinkedinCompetitorData extends Entity<LinkedinCompetitorDataProps> {
  static create(props: LinkedinCompetitorDataProps) {
    return new LinkedinCompetitorData(props)
  }

  static reference(id: ID, props: LinkedinCompetitorDataProps) {
    return new LinkedinCompetitorData(props, id)
  }
}
