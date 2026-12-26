import type { XCreator } from '@/api/models/x-round-document'

export type XToolCount = {
  name: string
  videos: number
  creators: number
}

export function countXCreatorTools(creators: XCreator[], competitorNames: string[]): XToolCount[] {
  const names = new Map(competitorNames.map((name) => [toToolReference(name), name]))
  const counts = new Map<string, { name: string; videos: number; handles: Set<string> }>()

  for (const creator of creators) {
    for (const video of creator.videos) {
      const cited = new Map(video.tools.map((tool) => [toToolReference(tool), tool.trim()]))

      for (const [reference, tool] of cited) {
        const count = counts.get(reference) ?? {
          name: names.get(reference) ?? tool,
          videos: 0,
          handles: new Set<string>(),
        }
        count.videos += 1
        count.handles.add(creator.handle)
        counts.set(reference, count)
      }
    }
  }

  return [...counts.values()]
    .map(({ name, videos, handles }) => ({ name, videos, creators: handles.size }))
    .sort((first, second) => second.videos - first.videos || first.name.localeCompare(second.name))
}

function toToolReference(tool: string): string {
  return tool.trim().toLowerCase()
}
