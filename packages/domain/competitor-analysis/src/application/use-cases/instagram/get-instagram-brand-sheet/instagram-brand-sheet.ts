import type { InstagramCommentKind } from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'
import type { InstagramSheetField } from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

export type InstagramSheetFollowers = {
  value: number | null
  reason: string | null
  readAt: Date | null
  source: string | null
}

export type InstagramSheetPost = {
  code: string
  link: string
  account: string | null
  publishedAt: Date
  views: number | null
}

export type InstagramSheetOpening = {
  openingType: string | null
  count: number
  watched: number
}

export type InstagramSheetComments = {
  read: number
  kinds: { kind: InstagramCommentKind; count: number }[] | null
}

export type InstagramSheetOutsideFact = {
  field: InstagramSheetField
  statement: string | null
  figure: string | null
  url: string | null
  readAt: Date | null
  reason: string | null
}

export type InstagramBrandSheet = {
  competitor: { id: string; name: string }
  accounts: string[]
  followers: InstagramSheetFollowers
  posts: { own: InstagramSheetPost[]; mentioning: InstagramSheetPost[] }
  opening: InstagramSheetOpening
  comments: InstagramSheetComments
  outside: InstagramSheetOutsideFact[]
}
