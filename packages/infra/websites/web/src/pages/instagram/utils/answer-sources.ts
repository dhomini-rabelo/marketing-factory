import type {
  InstagramAnswer,
  InstagramAnswerSources,
  InstagramQuote,
  InstagramRowSource,
} from '@/api/models/instagram'
import { describeExcerpt } from '@/pages/instagram/utils/external-page-labels'

export function findSourceLink(
  source: InstagramRowSource,
  sources: InstagramAnswerSources,
): string | null {
  if ('post' in source) return sources.posts.find(({ code }) => code === source.post)?.link ?? null
  if ('fact' in source) return sources.facts.find(({ id }) => id === source.fact)?.url ?? null
  if ('creator' in source) {
    return sources.creators.find(({ handle }) => handle === source.creator)?.link ?? null
  }
  return sources.profiles.find(({ handle }) => handle === source.profile)?.link ?? null
}

export function describeQuote(
  { source, text }: InstagramQuote,
  sources: InstagramAnswerSources,
): string | null {
  if (!('fact' in source)) return text && `“${text}”`
  const fact = sources.facts.find(({ id }) => id === source.fact)

  return fact ? describeExcerpt(fact) : text
}

export function countPages(facts: InstagramAnswerSources['facts']): number {
  return new Set(facts.map(({ url }) => url)).size
}

export function countSources({ facts, ...others }: InstagramAnswerSources): number {
  return Object.values(others).reduce((total, entries) => total + entries.length, countPages(facts))
}

export function listAnswerPostCodes({ sources, patterns }: InstagramAnswer): string[] {
  const sourceCodes = sources.posts.map(({ code }) => code)
  const patternCodes = patterns.flatMap(({ postCodes }) => postCodes)

  return [...new Set([...sourceCodes, ...patternCodes])]
}

export function usesOnlyExternalPages(answer: InstagramAnswer): boolean {
  const { facts, creators, profiles, comments } = answer.sources
  const otherSources = [creators, profiles, comments, listAnswerPostCodes(answer)]

  return facts.length > 0 && otherSources.every((entries) => entries.length === 0)
}
