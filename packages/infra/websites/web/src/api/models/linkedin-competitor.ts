import type { FindingKind } from '@/api/models/channel-analysis'

export type PostFormat =
  | 'text'
  | 'image'
  | 'carousel'
  | 'video'
  | 'poll'
  | 'article'
  | 'document'
  | 'other'

export type LinkedinPost = {
  publishedAt: string
  format: PostFormat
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

export type ReadingKey = 'format' | 'topics' | 'frequency' | 'tone' | 'cta' | 'topPost'

export type ReadingAnswer = {
  text: string
  kind: FindingKind
  url?: string | null
}

export type LinkedinReading = Record<ReadingKey, ReadingAnswer>

export type Seniority = 'c-level' | 'director' | 'manager' | 'specialist' | 'other' | 'unknown'

export type EngagementKind = 'comment' | 'reaction' | 'repost'

export type PostsStatus = 'read' | 'not_visible' | 'none_in_window' | 'not_read'

export type LabelCount = {
  label: string
  count: number
}

export type RoleComments = {
  role: string
  seniority: Seniority
  comments: number
}

export type RepresentativePost = Pick<
  LinkedinPost,
  'publishedAt' | 'format' | 'text' | 'textTruncated' | 'reactions' | 'comments' | 'reposts' | 'isRepost' | 'url'
>

export type Representative = {
  name: string
  title: string
  seniority: Seniority
  profileUrl: string | null
  engagement: Array<{ postUrl: string; kind: EngagementKind }>
  postsStatus: PostsStatus
  posts: RepresentativePost[]
  reading: ReadingAnswer | null
}

export type PeopleData = {
  sample: {
    postsRead: number
    commentsRead: number
    reactionsListRead: boolean
  }
  audience: {
    basis: 'commenters' | 'commenters-and-reactors'
    roles: LabelCount[]
    sectors: LabelCount[]
    note: string
  } | null
  commenters: {
    byRole: RoleComments[]
    unknownRole: number
  } | null
  representatives: Representative[]
}

export type NewsletterStatus = 'has' | 'none' | 'not_seen'

export type NewsletterEdition = {
  title: string
  publishedAt: string | null
  url: string | null
}

export type NewsletterItem = {
  name: string
  url: string | null
  frequency: string | null
  subscribers: number | null
  editions: NewsletterEdition[]
  reading: ReadingAnswer | null
}

export type NewsletterData = {
  status: NewsletterStatus
  items: NewsletterItem[]
  note: string | null
}

export type LinkedinCompetitorHttp = {
  schema: string
  name: string
  normalizedName: string
  competitor: string
  pageUrl: string
  followers: number | null
  status: 'complete' | 'partial'
  collectedAt: string
  limits: { notes: string[]; [key: string]: unknown }
  posts: LinkedinPost[]
  reading: LinkedinReading
  people?: PeopleData
  newsletter?: NewsletterData
}

export type LinkedinCompetitorSummaryHttp = {
  name: string
  normalizedName: string
  status: 'complete' | 'partial'
  followers: number | null
  collectedAt: string
  postCount: number
}
