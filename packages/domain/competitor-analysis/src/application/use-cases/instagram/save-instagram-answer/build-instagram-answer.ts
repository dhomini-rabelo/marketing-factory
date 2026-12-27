import { ID } from '@domain/base'
import type { InstagramAnswerDelivery } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-answer/instagram-answer-delivery'
import { normalizeInstagramHandle } from '@domain/competitor-analysis/application/utils/normalize-instagram-handle'
import type {
  InstagramAnswer,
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
    sources: {
      ...delivery.sources,
      creators: delivery.sources.creators.map(normalizeInstagramHandle),
      profiles: delivery.sources.profiles.map(normalizeInstagramHandle),
    },
    visuals: delivery.visuals.map(normalizeRowHandles),
  }
}

function normalizeRowHandles(visual: InstagramVisual): InstagramVisual {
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
