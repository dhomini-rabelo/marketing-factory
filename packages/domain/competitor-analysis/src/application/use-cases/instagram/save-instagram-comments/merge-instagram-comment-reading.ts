import {
  keepReasonsOfEmptyFields,
  mergeMeasuredFields,
} from '@domain/competitor-analysis/application/utils/merge-measured-fields'
import type {
  InstagramComment,
  InstagramCommentReading,
} from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'

type ReadingMerge = { reading: InstagramCommentReading; conflictingFields: string[] }
type CommentsMerge = { comments: InstagramComment[] | null; conflictingFields: string[] }

export function mergeInstagramCommentReading(
  stored: InstagramCommentReading | null,
  delivered: InstagramCommentReading,
): ReadingMerge {
  if (!stored) {
    return { reading: delivered, conflictingFields: [] }
  }

  const { comments, conflictingFields } = mergeComments(stored.comments, delivered.comments)
  const notMeasured = keepReasonsOfEmptyFields({
    fields: { comments },
    storedReasons: stored.notMeasured,
    incomingReasons: delivered.notMeasured,
  })

  return { reading: { ...stored, comments, notMeasured }, conflictingFields }
}

function mergeComments(
  stored: InstagramComment[] | null,
  delivered: InstagramComment[] | null,
): CommentsMerge {
  if (!delivered) {
    return { comments: stored, conflictingFields: [] }
  }

  const comments = new Map((stored ?? []).map((comment) => [comment.number, comment]))
  const conflictingFields: string[] = []

  delivered.forEach((incoming) => {
    const saved = comments.get(incoming.number)

    if (!saved) {
      comments.set(incoming.number, incoming)
      return
    }

    const merge = mergeMeasuredFields<InstagramComment>({ stored: saved, incoming })

    comments.set(incoming.number, merge.merged)
    conflictingFields.push(
      ...merge.conflictingFields.map((field) => `comments.${incoming.number}.${field}`),
    )
  })

  return { comments: [...comments.values()], conflictingFields }
}
