import type { InstagramSheetComments } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-brand-sheet/instagram-brand-sheet'
import {
  InstagramCommentKind,
  InstagramCommentReading,
} from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'
import type { InstagramPost } from '@domain/competitor-analysis/enterprise/entities/instagram-post'

const MINIMUM_COMMENTS = 20

export function describeBrandComments(input: {
  readings: InstagramCommentReading[]
  posts: InstagramPost[]
}): InstagramSheetComments {
  const codes = new Set(input.posts.map((post) => post.code))
  const comments = input.readings
    .filter((reading) => codes.has(reading.code))
    .flatMap((reading) => reading.comments ?? [])

  if (comments.length < MINIMUM_COMMENTS) {
    return { read: comments.length, kinds: null }
  }

  const kinds = Object.values(InstagramCommentKind)
    .map((kind) => ({ kind, count: comments.filter((comment) => comment.kind === kind).length }))
    .filter(({ count }) => count > 0)
    .sort((left, right) => right.count - left.count)

  return { read: comments.length, kinds }
}
