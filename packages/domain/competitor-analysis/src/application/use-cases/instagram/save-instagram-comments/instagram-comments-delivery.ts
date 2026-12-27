import type { InstagramComment } from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'

export interface InstagramCommentsDelivery {
  readAt: string
  comments: InstagramComment[] | null
  notMeasured?: Record<string, string>
}
