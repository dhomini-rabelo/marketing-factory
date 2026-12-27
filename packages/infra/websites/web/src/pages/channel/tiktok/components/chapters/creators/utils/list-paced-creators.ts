import type { CreatorReading } from '@/pages/channel/tiktok/utils/creator-readings'
import { VIDEO_ORIGINS } from '@/pages/channel/tiktok/utils/video-origin'

export const SAVED_PROFILE_LIMIT = 8

export function listPacedCreators(creators: CreatorReading[]): CreatorReading[] {
  const saved = creators.filter((creator) => creator.measured !== null)
  const brazilFirst = VIDEO_ORIGINS.flatMap((origin) =>
    saved.filter((creator) => creator.origin.origin === origin),
  )
  const kept = new Set(brazilFirst.slice(0, SAVED_PROFILE_LIMIT))

  return creators.filter((creator) => creator.measured === null || kept.has(creator))
}
