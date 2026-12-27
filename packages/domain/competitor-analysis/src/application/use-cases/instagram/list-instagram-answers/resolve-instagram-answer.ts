import {
  InstagramFactSource,
  InstagramCreatorSource,
  InstagramPostSource,
  InstagramProfileSource,
  InstagramResolvedCommentSource,
  InstagramResolvedCount,
  resolveInstagramCommentSources,
  resolveInstagramCounts,
  resolveInstagramCreatorSources,
  resolveInstagramFactSources,
  resolveInstagramPostSources,
  resolveInstagramProfileSources,
} from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-sources'
import { listCitedSources } from '@domain/competitor-analysis/application/validation/instagram-answer'
import {
  findInstagramFact,
  InstagramCollectionMaterial,
} from '@domain/competitor-analysis/application/validation/instagram-sources'
import type {
  InstagramAnswer,
  InstagramVisual,
} from '@domain/competitor-analysis/enterprise/entities/instagram-answer'

export type InstagramResolvedAnswerSources = {
  posts: InstagramPostSource[]
  facts: InstagramFactSource[]
  creators: InstagramCreatorSource[]
  profiles: InstagramProfileSource[]
  comments: InstagramResolvedCommentSource[]
}

export type InstagramResolvedAnswer = Omit<
  InstagramAnswer,
  'collectionId' | 'sources' | 'counts'
> & {
  sources: InstagramResolvedAnswerSources
  counts: InstagramResolvedCount[]
}

export function resolveInstagramAnswer(
  answer: InstagramAnswer,
  material: InstagramCollectionMaterial,
): InstagramResolvedAnswer {
  const { collectionId: _collectionId, sources, counts, visuals, ...saved } = answer
  const cited = listCitedSources(answer)

  return {
    ...saved,
    visuals: visuals.map((visual) => fillFactQuotes(visual, material)),
    counts: resolveInstagramCounts(counts),
    sources: {
      posts: resolveInstagramPostSources(cited.posts, material),
      facts: resolveInstagramFactSources(cited.facts, material),
      creators: resolveInstagramCreatorSources(cited.creators),
      profiles: resolveInstagramProfileSources(cited.profiles, material),
      comments: resolveInstagramCommentSources(sources.comments, material),
    },
  }
}

function fillFactQuotes(
  visual: InstagramVisual,
  material: InstagramCollectionMaterial,
): InstagramVisual {
  if (visual.kind !== 'quotes') {
    return visual
  }

  return {
    ...visual,
    quotes: visual.quotes.map((quote) =>
      'fact' in quote.source
        ? { ...quote, text: findInstagramFact(material, quote.source.fact)?.fact.excerpt ?? null }
        : quote,
    ),
  }
}
