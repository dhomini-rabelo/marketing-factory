import type { InstagramAnswerSources, InstagramRowSource } from '@/api/models/instagram'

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
