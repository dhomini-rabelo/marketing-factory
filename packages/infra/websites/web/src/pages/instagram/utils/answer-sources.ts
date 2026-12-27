import type {
  InstagramAnswer,
  InstagramAnswerSources,
  InstagramRowSource,
} from '@/api/models/instagram'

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

export function countSources(sources: InstagramAnswerSources): number {
  return Object.values(sources).reduce((total, entries) => total + entries.length, 0)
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
