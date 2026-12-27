import type { InstagramCommentReading } from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'

export function countReadComments(reading: InstagramCommentReading | null): number | null {
  return reading?.comments?.length ?? null
}
