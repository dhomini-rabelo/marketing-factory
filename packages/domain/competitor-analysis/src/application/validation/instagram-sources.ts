import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { normalizeInstagramHandle } from '@domain/competitor-analysis/application/utils/normalize-instagram-handle'
import type {
  InstagramCommentSource,
  InstagramSources,
  InstagramTableRowSource,
  InstagramVisual,
} from '@domain/competitor-analysis/enterprise/entities/instagram-answer'
import type { InstagramCommentReading } from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'
import type { InstagramCreator } from '@domain/competitor-analysis/enterprise/entities/instagram-creator'
import type {
  InstagramExternalFact,
  InstagramExternalPage,
} from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'
import type { InstagramPost } from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import type { InstagramProfile } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import type { FieldIssue } from '@domain/projects'

export interface InstagramCollectionMaterial {
  posts: InstagramPost[]
  profiles: InstagramProfile[]
  creators: InstagramCreator[]
  pages: InstagramExternalPage[]
  commentReadings: InstagramCommentReading[]
}

export type InstagramSourceReference =
  | InstagramTableRowSource
  | { comment: InstagramCommentSource }

export interface InstagramFieldSource {
  field: string
  source: InstagramSourceReference
}

export function listPostReferences(field: string, postCodes: string[]): InstagramFieldSource[] {
  return postCodes.map((post, position) => ({ field: `${field}[${position}]`, source: { post } }))
}

export function listSourceReferences(
  field: string,
  sources: InstagramSources,
): InstagramFieldSource[] {
  return [
    ...listPostReferences(`${field}.posts`, sources.posts),
    ...sources.facts.map((fact, position) => ({
      field: `${field}.facts[${position}]`,
      source: { fact },
    })),
    ...sources.creators.map((creator, position) => ({
      field: `${field}.creators[${position}]`,
      source: { creator },
    })),
    ...sources.profiles.map((profile, position) => ({
      field: `${field}.profiles[${position}]`,
      source: { profile },
    })),
    ...sources.comments.map((comment, position) => ({
      field: `${field}.comments[${position}]`,
      source: { comment },
    })),
  ]
}

export function listVisualSourceReferences(
  field: string,
  visuals: InstagramVisual[],
): InstagramFieldSource[] {
  return visuals.flatMap((visual, position) =>
    listOneVisualReferences(`${field}[${position}]`, visual),
  )
}

export function findInstagramFact(
  material: InstagramCollectionMaterial,
  factId: string,
): { page: InstagramExternalPage; fact: InstagramExternalFact } | null {
  for (const page of material.pages) {
    const fact = page.facts.find((other) => other.id === factId)

    if (fact !== undefined) {
      return { page, fact }
    }
  }

  return null
}

export function checkSources(input: {
  references: InstagramFieldSource[]
  material: InstagramCollectionMaterial
}): (FieldIssue | null)[] {
  return input.references.map((reference) =>
    isInCollection(reference.source, input.material)
      ? null
      : { field: reference.field, code: CompetitorAnalysisErrorCode.SOURCE_NOT_IN_COLLECTION },
  )
}

function listOneVisualReferences(field: string, visual: InstagramVisual): InstagramFieldSource[] {
  if (visual.kind === 'table') {
    return visual.rows.flatMap((row, position) =>
      row.source === null ? [] : [{ field: `${field}.rows[${position}].source`, source: row.source }],
    )
  }

  if (visual.kind === 'quotes') {
    return visual.quotes.map((quote, position) => ({
      field: `${field}.quotes[${position}].source`,
      source: quote.source,
    }))
  }

  if (visual.kind === 'videos') {
    return listPostReferences(`${field}.postCodes`, visual.postCodes)
  }

  return []
}

function isInCollection(
  source: InstagramSourceReference,
  material: InstagramCollectionMaterial,
): boolean {
  if ('post' in source) {
    return material.posts.some((post) => post.code === source.post)
  }

  if ('fact' in source) {
    return findInstagramFact(material, source.fact) !== null
  }

  if ('creator' in source) {
    const handle = normalizeInstagramHandle(source.creator)

    return material.creators.some((creator) => creator.handle === handle)
  }

  if ('profile' in source) {
    const handle = normalizeInstagramHandle(source.profile)

    return material.profiles.some(
      (profile) => profile.handle === handle && profile.followers !== null,
    )
  }

  return material.commentReadings.some(
    (reading) =>
      reading.code === source.comment.postCode &&
      (reading.comments ?? []).some((comment) => comment.number === source.comment.number),
  )
}
