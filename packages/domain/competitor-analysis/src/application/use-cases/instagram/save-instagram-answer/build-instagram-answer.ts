import { ID } from '@domain/base'
import type { InstagramAnswerDelivery } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-answer/instagram-answer-delivery'
import { normalizeInstagramHandle } from '@domain/competitor-analysis/application/utils/normalize-instagram-handle'
import { removeRepeated } from '@domain/competitor-analysis/application/utils/remove-repeated'
import type {
  InstagramAnswer,
  InstagramSources,
  InstagramVisual,
} from '@domain/competitor-analysis/enterprise/entities/instagram-answer'

export function buildInstagramAnswer(input: {
  collectionId: ID
  questionId: string
  delivery: InstagramAnswerDelivery
}): InstagramAnswer {
  const { collectionId, questionId, delivery } = input

  return {
    ...delivery,
    collectionId,
    questionId,
    updatedAt: new Date(),
    sources: buildSources(delivery.sources),
    patterns: delivery.patterns.map((pattern) => ({
      ...pattern,
      postCodes: removeRepeated(pattern.postCodes),
    })),
    visuals: delivery.visuals.map(buildVisual),
  }
}

function buildSources(sources: InstagramSources): InstagramSources {
  const comments = new Map(
    sources.comments.map((comment) => [`${comment.postCode}/${comment.number}`, comment]),
  )

  return {
    posts: removeRepeated(sources.posts),
    facts: removeRepeated(sources.facts),
    creators: removeRepeated(sources.creators.map(normalizeInstagramHandle)),
    profiles: removeRepeated(sources.profiles.map(normalizeInstagramHandle)),
    comments: [...comments.values()],
  }
}

function buildVisual(visual: InstagramVisual): InstagramVisual {
  if (visual.kind === 'videos') {
    return { ...visual, postCodes: removeRepeated(visual.postCodes) }
  }

  if (visual.kind !== 'table') {
    return visual
  }

  return {
    ...visual,
    rows: visual.rows.map((row) => {
      if (row.source && 'creator' in row.source) {
        return { ...row, source: { creator: normalizeInstagramHandle(row.source.creator) } }
      }

      if (row.source && 'profile' in row.source) {
        return { ...row, source: { profile: normalizeInstagramHandle(row.source.profile) } }
      }

      return row
    }),
  }
}
