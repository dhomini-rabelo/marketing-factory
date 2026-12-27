import { ID } from '@domain/base'
import type { InstagramCommentsDelivery } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-comments/instagram-comments-delivery'
import { toFilledText } from '@domain/competitor-analysis/application/utils/to-filled-text'
import type {
  InstagramComment,
  InstagramCommentReading,
} from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'

export function buildInstagramCommentReading(input: {
  collectionId: ID
  code: string
  delivery: InstagramCommentsDelivery
}): InstagramCommentReading {
  const { collectionId, code, delivery } = input

  return {
    collectionId,
    code,
    readAt: new Date(delivery.readAt),
    comments: delivery.comments?.map(buildComment) ?? null,
    notMeasured: delivery.notMeasured ?? {},
  }
}

function buildComment(comment: InstagramComment): InstagramComment {
  return {
    number: comment.number,
    text: comment.text,
    kind: comment.kind,
    subject: toFilledText(comment.subject),
    toolMentioned: toFilledText(comment.toolMentioned),
  }
}
